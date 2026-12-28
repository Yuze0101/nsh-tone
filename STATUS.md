# STATUS.md — 进度快照

> 每次循环结束必须更新本文件顶部「快照」与「本轮记录」。机器可读进度以 `node scripts/progress.mjs` 为准。

## 快照（更新于 2026-12-28）

- **当前阶段**：P4 生态与交付 —— **完成**（P0 地基 35/35、P1 原子 92/92、P2 数据 / AI / 复杂件 45/45、P3 12/44 已完成；W-13 Skill（D-183）、W-16 发布（D-184）、W-17 多端验收（D-185）完成；P4 4/4）；下一阶段 P5 `W-18` 打磨；沿用分支 `work/p0`；`animated-icon` 按用户决定跳过
- **进度**：entries 166/204（116/116 component；P3 12 条已交付 pattern）；workstreams 17/18（W-01..W-17 已完成；余 P5 W-18 打磨）；P0 35/35、P1 92/92、P2 45/45、P3 12/44、P4 4/4，总完成 188/222；**剩余可做：1 个 workstream（W-18）**
- **上一个完成**：`W-17` 多端验收（D-185）—— 玻璃表面实底优先修正（`glassSurfaceLook` floating/bar/pillActive/nested 实底纸面，`media` 仅在有背景滤镜平台磨砂、Linux/终端/GPUI 回退实底 popover；`lightbox` `darkGlass()` 实底深色 popover；`arc-slider` 拖动镜头无 backdrop 时实底 `tone-control-thumb`；`prompt-composer` 菜单边 `tone-border`）、`tests/platform-check/` 巡检夹具 4/4（headless / TUI / web / Linux GTK / GPUI 全过）、`scripts/platform-matrix.mjs`（`--only/--json/--write/--shots`）、`docs/platforms.md`（实测矩阵 + 降级规则 + 已知缺口；macOS/Windows/iOS/Catalyst/Android 本机不可运行，如实列 not run）、`docs/screenshots/platform/{linux,gpui,web}.png` + `tui-cells.json`、`tests/platform.test.ts` 5/5、12 份 zh/en API 文档与 8 组组件测试同步、CHANGELOG `[Unreleased]`
- **下一个**：P5 `W-18` 打磨（全量截图逐项对照 Tone UI / `nsh test --trace` 性能 / a11y 实测 / 发布前 checklist）
- **阻塞**：无（33 条 blocked 均为用户裁剪 / 推迟项：32 条 user-cut pattern / editorial-blocks + `animated-icon` user-deferred）
- **NEEDS INPUT**：无待办。P-001 已定（D-186：`nsh-tone`，`github.com/Yuze0101/nsh-tone`）；存根 crate 已由 `.github/workflows/release.yml` 发布为 crates.io `nsh-tone` 0.1.3（D-187）。
- **门禁**：`node scripts/progress.mjs --check --strict` → PASS（0 违规，188/222 done；33 blocked = 用户裁剪 / 推迟项）

## 已完成

- 条目级状态与证据路径：`docs/registry/components.tsv`（204 条）与 `docs/registry/workstreams.tsv`（18 条）；决策索引：`docs/decisions.md`。
- 最近完成（2026-12-28）：W-17 多端验收（D-185）、W-16 发布（D-184）、W-13 Skill（D-183）、W-12 文档站（D-182）、P3 恢复批次 `empty-state`/`split-pane`/`app-shell`/`page-header`/`settings-section`（D-176..D-181）；此前条目见归档索引与 TSV。

## 进行中

- 无。P0–P2 与 P4 完成；P5 `W-18` 为唯一 todo（用户指示暂不打磨）；33 条 blocked 为用户裁剪 / 推迟项。

## 本轮记录（最新在上）

### 2026-12-28 — crates.io 发布：`nsh-tone` 0.1.3 与 Release workflow（D-187）
- 原因：用户已在 GitHub 仓库的 `crates.io` environment 配好 secret `CARGO_REGISTRY_TOKEN` 并要求代跑发布；本地无 cargo credentials / 环境变量（`cargo publish` 报 `no token found`；`gh secret list` 只看仓库级为空，environment 级要到 `environments/crates.io/secrets` 才看到该名）。
- 新增 `.github/workflows/release.yml`（Release）：`push: tags: ["v*"]` 或 `workflow_dispatch`（`tag` 输入，缺省 `v<manifest version>`）；job `environment: crates.io`，checkout `main` + `fetch-depth: 0`，解析并校验 tag（`v<version>`、`packages/tone/nsh.json` 与之相等、`<tag>:nsh.json` 与之相等、`git diff --quiet "<tag>^{commit}" "HEAD:packages/tone"` 证明 tag 包树 == main 的包目录；tag 在 `release/nsh-tonenote` split 分支而非 main），`node scripts/release.mjs stage`，`cargo publish --allow-dirty`（先查 crates.io API，已存在的版本跳过），最后轮询 crates.io API 确认上线；token 只经 `env` 传入不打印。
- 手动触发 `gh workflow run release.yml -f tag=v0.1.3` → run 52313630181 success（26s）：`staged … 416 files, 9 exports, 6.3 MiB`、`cargo package: 1.78 MiB (limit 10.00 MiB)`、`Packaged 417 files, 6.3MiB (1.8MiB compressed)`、`published: v0.1.3 -> https://crates.io/crates/nsh-tone/0.1.3`；`.crate` sha256 `426c8ddf4f18b4b4387850aa7cd87fc20bf317dcff5a181e3efb27444f3f0537`（1,868,894 B）；crates.io API：`max_version 0.1.3`、index `{"name":"nsh-tone","vers":"0.1.3","deps":[],"cksum":"426c8ddf…","features":{},"yanked":false,"pubtime":"2026-12-28T14:19:18Z"}`，license MIT、homepage/documentation 指 GitHub Pages 文档站。
- 安装实测：临时应用（`NSH_HOME=<tmp>`）`nsh add nsh-tone@^0.1.3` 从 crates.io 下载安装 `nsh-tone 0.1.3`（9 个子路径：`nsh-tone`、`/behaviors`、`/blocks`、`/charts`、`/fonts`、`/fonts/latin`、`/fonts/system`、`/genui`、`/icons`；`src/fonts/` 只带 `index.ts`/`latin.ts`/`register.ts`/`system.ts`）；配 `theme.json` + `tailwind` 后 `nsh check` 0 错误、`nsh test` 1/1 通过；临时目录已删。
- 文档/测试：`README.md`/`README.zh.md` 安装段（crates.io 存根 `nsh add nsh-tone@^0.1.3` vs GitHub tag 完整包）与状态段、`docs-site/src/content/pages/guide.{en,zh}.md` 安装段、`docs/release.md`（实测、已发布、发布步骤 7、证据）、`docs/decisions.md` D-187、`tests/release.test.ts` 新增 release.yml 守卫测试（8/8 通过）。
- 未做/说明：没有为 0.1.0–0.1.2 补发 crates.io（只有 0.1.3 发布）；未单独分发 CJK 字体 nshm（仍按 docs/release.md 的取舍）。`main` 推送会再次触发 Pages 构建（Release workflow 不受影响）。

### 2026-12-28 — GitHub 发布：README / LICENSE / 文档站 GitHub Pages / 仓库推送（D-186）
- 新增根 `README.md`（英文）+ `README.zh.md`（中文）：项目介绍、特性、快速开始（`tone.mjs init` 流程经临时应用 `nsh check` + `nsh test` 实测）、安装（`nsh add github:Yuze0101/nsh-tone@^0.1.3` + `theme.json` / `tailwind` 说明，经含 `theme.json` 的临时应用实测）、子路径表、文档站 / 平台 / 状态与已知限制、许可与致谢；根 `LICENSE`（MIT）。
- 文档站改为 GitHub Pages 项目站点：`docs-site/astro.config.mjs` `site: https://yuze0101.github.io`（`base` 仍由 `PUBLIC_SITE_BASE` 覆盖）；`docs-site/src/lib/site.mjs` 新增 `SITE_ORIGIN` / `SITE_BASE` / `SITE_URL`（`https://yuze0101.github.io/nsh-tone`）并修正 `abs()`（项目子路径）；`REPO_URL` 指向本仓库、新增 `TONE_URL` 指向 ToneNote，Footer 改为 `GitHub · Tone UI`；`scripts/build-skill.mjs`、`scripts/release.mjs`、`skills/nsh-tone/SKILL*.md` 与生成物同步新站点 URL；指南页（en/zh）安装步骤改为真实流程；`docs-site/tests/docs.test.ts` 站内链接检查适配 base 路径。
- 新增 `.github/workflows/pages.yml`：`main` 推送时从 `vendor/nsh` submodule 构建 web 运行时（`nsh-platform-web` `compiler` 与 `browser` profile）、运行 `scripts/build-demos.mjs` 生成 171 个 demo 到 `docs-site/public/play/`、以 `PUBLIC_SITE_BASE`（Pages `base_path`）`bun run build`、`bun test tests`，再部署 `docs-site/dist` 到 GitHub Pages。
- 版本：`packages/tone/nsh.json` `0.1.2` → `0.1.3`（CHANGELOG `[0.1.3] - 2026-12-28`；原因：`fe8560a` 同步 vendor 后包内 `theme/contrast-report.{json,md}` 的元数据变了，而 `v0.1.2` tag 已指向旧提交，`release.mjs tag` 拒绝移动 tag）；10 个 `nsh.lock` 与 `tests/package.test.ts` 同步 `0.1.3`；`node scripts/release.mjs tag` 生成新 split 提交并打附注 tag `v0.1.3`。
- 推送：新建公开仓库 `Yuze0101/nsh-tone`（`main` = `work/p0` HEAD）并推送 `release/nsh-tonenote` 与 `v0.1.0`..`v0.1.3` tags；Pages 设为 workflow 构建。
- 未做/说明：`cargo publish`（crates.io 存根 crate，需 token）当时仍未执行（后于 D-187 由 Release workflow 发布 0.1.3）；Pages workflow 的首次远端运行结果以 GitHub Actions 为准（本地已用同一脚本链构建 354 页并通过 `bun test tests`）。

### 2026-12-28 — 文档压缩（清理开发过程记录）
- `docs/decisions.md`：916 KB → 80 KB。D-001..D-025、D-120、D-124、D-174、D-182..D-185 保留全文；其余 153 条逐组件 / 分步条目压缩为一行索引；修复 `## Pending` 表格错位（原夹在 D-091/D-092 之间，现移至文末）；移除对 `docs/spikes/*`、`docs/tonenote-to-nsh-analysis.md`、`docs/genui.md` 的失效引用。
- `STATUS.md`：去掉重复的 `## 本轮记录` 标题与 18 条重复记录、删除过时的 `## 下一步队列（P0 顺序）`、更新 `## 进行中`。
- 已按用户确认删除过程文档：`docs/loop-prompt.md`、`docs/tonenote-to-nsh-analysis.md`、`docs/genui.md`（与 docs-site `genui.zh.md` 重复）、`docs/spikes/`（`gaps.md`、`fork-effects.md`、`app/`）。保留功能/交付文档 `docs/{docs-site,tone-cli,skill,packaging,release,platforms,sdk-behaviors}.md`、`docs/registry/*.tsv` 与 `docs/screenshots/`（发布门禁证据）。

### 2026-12-28 — P4 `W-17` 多端验收完成（D-185）
- 条目：`W-17` 多端验收（workstream）→ done；strict gate 187/222 → **188/222**，workstreams 17/18，P4 4/4 完成。
- 库内修正：`looks/surface.ts` `glassSurfaceLook` 按 `glassBackdropSupported()` 与 Tone `03-surfaces-glass.css` 重写为实底优先（floating/pill/base → 实底 `popover` + `tone-border`/深色 `tone-border-strong` + 两层 `shadowPopover`；bar → `tone-bg` + `tone-rail` + `barShadow`；pillActive → `surface`/`elevated` + `shadowXs`；nested 实底；media 仅有 backdrop 平台磨砂 `#ffffffa8`/`#121214a3`，Linux/终端/GPUI 回退实底 popover）；`looks/lightbox.ts` `darkGlass()` 实底深色 popover（`#1d1d20` + `#3f3f44` + 深色 `shadowPopover`）；`looks/arc-slider.ts` 拖动镜头无 backdrop 时实底 `tone-control-thumb`（Tone `[data-tone-surface="solid"]` 规则），`dragBackdrop` 可选；`looks/prompt-composer.ts` 菜单边 `tone-border`。
- 测试/文档：更新 8 组组件测试（`floating-bar`、`toc`、`tour`、`prompt-composer`、`index-bar`、`lightbox`、`arc-slider`、`sticky-action-bar`）与 12 份 zh/en API 文档的实底期望值/描述；新增 `tests/platform-check/`（720×520 单屏夹具 + 4 条测试 + `.shots` 截图测试）、`tests/platform.test.ts`（5 条）、`scripts/platform-matrix.mjs`、`docs/platforms.md`（矩阵表由 `--write` 生成）、`docs/screenshots/platform/`（linux/gpui/web PNG + tui-cells.json）。
- 实测（2026-12-28，linux-x86_64，nsh 0.11.0）：`node scripts/platform-matrix.mjs` 可用目标 5/5 通过（headless 4/4 `ios/ios/phone` backdrop=true；TUI 4/4 `linux/linux/terminal` backdrop=false、图标不绘制、`[✓] Remember`、`Pro▾`、cells JSON 226297 B；web 4/4 `web/web/desktop` backdrop=true PNG 26726 B；Linux GTK 4/4 backdrop=false PNG 35879 B；GPUI 4/4 报告 `linux/linux/desktop` backdrop=false PNG 47496 B）；macos/windows/ios/catalyst/android 列 not run（缺 host/SDK 或未发布 linux-x86_64 运行时）。夹具测试在 4 个真实目标上全部 4/4。
- 已知缺口（如实记录）：gpui 宿主 `initial_environment()` 未设 `Environment.platform`，`platform.name` 报 OS 名（Linux 上 `linux`）；Linux 上因 `os==="linux"` 仍降级，macOS/Windows 的 GPUI 宿主未验证且会误判 backdrop=true（修复属 fork，预编译 gpui 运行时未重建）；GPUI 不绘制 `maskImage`；TUI 的 `viewStyle` 边框色为 undefined；无头 Chrome `locale()` 跟随浏览器（本机 zh-CN，`tests/genui-check/Extended.test.tsx:114` 在 `--target web` 下因中文文案不匹配英文断言，属宿主语言环境差异）。
- 验证：`node --test tests/*.test.ts` 138/139（唯一失败为 `release.test.ts` 的 tag 检查要求 `packages/tone` 干净——工作树改动待本次提交后通过）；组件 `nsh test` 688 中 687 过（1 条 arc-slider 时序抖动，单跑 5/5）；`tests/platform-check` 在 headless/tui/web/linux/gpui 4/4；look-guard 3/3；`node scripts/progress.mjs --check --strict` PASS 188/222。
- 提交：见 git log（`fix(looks)` 玻璃实底优先、`test(platform)` 巡检夹具、`docs(platforms)` 报告、`docs(status)` 本轮记录）。
- 未做/留给后续：macOS/Windows/iOS/Android 真机/模拟器验收（平台里程碑）；688 条既有组件测试跨目标重写与逐组件真实目标截图对照（W-18）；fork 重建 gpui host 设 `platform: Some("gpui")`。

### 2026-12-28 — P4 `W-16` 发布完成（D-184）
- 条目：`W-16` 发布（workstream）→ done；strict gate 186/222 → **187/222**，workstreams 16/18。
- 新增：`CHANGELOG.md`（Keep a Changelog；`[Unreleased]` + `[0.1.0] - 2026-12-28`，含 Added ×13 组、Known limitations 3 条）、`docs/release.md`（版本策略、Git tag、crates.io 存根与 10 MiB 上限、发版步骤、验证、证据）、`scripts/release.mjs`（`check | stage [--out DIR] [--no-package] | tag [--dry-run] | --version | help`；导出 `checkSource/changelogProblems/checkTag/checkRelease/parseChangelog/escapingImports/stagePackage/packageCrate/runCli`）、`tests/release.test.ts`（7 项）、`packages/tone/src/generated/email-palettes.ts`（`scripts/build-theme.ts` 第 10 个生成文件）、`.gitignore` 增 `dist/`；文档更新 `docs/packaging.md`、`packages/tone/README.md`（Releasing）、`tests/README.md`、`docs/genui.md`、`docs-site/src/content/pages/genui.zh.md`、`docs/decisions.md`（D-184 + W-14 修正注）。
- 发布机制：库版本唯一事实源 `packages/tone/nsh.json` `version` `0.1.0`；Git tag 为附注 tag `v<version>`，打在 `release/nsh-tonenote` 分支（`git subtree split --prefix=packages/tone HEAD` 的提交，根即 nshm），本地已建（未推送；仓库无 remote）。crates.io 存根 crate 由 `release.mjs stage` 在 `dist/nsh-tone-crate/`（gitignore）生成：受版本控制文件去掉 `nsh-tone/fonts/{misans,harmony,oppo}` 与 6 个 CJK 源文件，保留 `fonts/latin`、`fonts/system`，加 `Cargo.toml` + 空 `src/lib.rs`（无 `native_module`）。
- 实测：完整包 `cargo package` 422 文件 44.1 MiB 压缩 / 61.2 MiB 解压（CJK 字体 base64 模块 ~43 MiB 压缩）→ 超 crates.io 默认 10 MiB 上限（`crates.io` `publish_limits.rs` `upload_size = 10 * 1024 * 1024`）；存根 crate 415 文件 1.78 MiB（1,862,175 B）压缩，`cargo package` 通过。`git subtree split` → 本地裸仓（推 `release/nsh-tonenote`→`main` + `v0.1.0`）→ 临时应用 `NSH_HOME=<tmp> nsh add file://…` 安装 `nsh-tone 0.1.0`（12 子路径）→ `nsh check` + `nsh test`（`ToneApp`/`ToneButton`/`ToneIcon`/`genui.toneRegistry` 59/`behaviors`/`charts`/`fonts`）1/1 通过；解包存根目录 `nsh add --path` 后同样 1/1 通过（9 子路径）。
- 随 W-16 发现并修复的缺陷（提交 `4776828 fix(package): generate email channel palettes inside the nshm`）：`packages/tone/src/genui/channels/email.ts` 原 `import … from "../../../../../theme/schema/palettes.ts"` 越出 `packages/tone/`——仓库内 `nsh check` 正常，但 nshm 装到 `~/.nsh/nshms` 后包外文件不存在，`nsh check` 报 TS2307 `Cannot find module '../../../../../theme/schema/palettes.ts'`（半成品物被停在半路：只剩 email 一处越界 import）。修法：`build-theme.ts` 生成 `src/generated/email-palettes.ts`（sand 画布 light/dark + `TONE_DEFAULT_ACCENT_SCHEMA` light/dark + `TONE_STATUS_SCHEMA`，自带接口类型、无 import），`email.ts` 改指 `../../generated/email-palettes.ts`；`release.mjs check` 与 `tests/release.test.ts` 守卫「包内无越界相对 import」。`docs/genui.md`、`docs-site/src/content/pages/genui.zh.md` 同步并 `bun run build` 重建（354 页，bun test 11/11）。
- 提交：`4776828 fix(package): generate email channel palettes inside the nshm`、`660647d feat(release): add version policy, CHANGELOG and release helper with carrier crate`、`ce2f755 docs(status): record W-16 release round and tolerate a 2-item queue in plan test`、`11ef067 docs(registry): mark W-16 release done with evidence`；本地 tag `v0.1.0` → `d6f33fb`（`release/nsh-tonenote` 分支同，未推送）。
- 验证：`tests/release.test.ts` 7/7；`node scripts/release.mjs check` 通过；合并 Node 套件（package/theme/genui-channels/skill/audit-cli/docs-site/fonts/gallery + release）65/65（`audit-cli.test.ts` 的 `plan --next 3` 断言在可做队列只剩 2 项时改为 `>0 && <=3`，`ce2f755`）；全量 `node scripts/run-tests.ts` **ALL PASS 21/21**（node 18 文件、gallery、tests/components 与 8 个 *-check 应用）；`tests/package-check` `nsh check` + `nsh test` 1/1；`tests/genui-check`、`gallery` `nsh check` 通过；`build-theme --check`（10 文件）、`build-skill --check`、`gen-docs --check`、`build-fonts --check` 通过；`node scripts/tone.mjs audit` 727 文件 0 违规；文档站 `bun run build` 354 页、`bun test tests` 11/11。
- 未做/留给后续：`cargo publish` 与推送 tag/分支（仓库未公开、P-001 占位名）；从 crates.io 单独分发 CJK 字体（独立 nshm，未纳入）；macOS 原生验收截图与多端矩阵（W-17）。

### 2026-12-28 — P4 `W-13` Skill 完成（D-183）
- 条目：`W-13` Skill（workstream）→ done；strict gate 185/222 → **186/222**，workstreams 15/18。
- 新增：`skills/nsh-tone/SKILL.md`（英文入口页）、`skills/nsh-tone/SKILL.zh.md`（中文）、`scripts/build-skill.mjs`（生成器，`--check` 校验 9 个生成文件）、`tests/skill.test.ts`（7 项）、`docs/skill.md`；生成物 `skills/nsh-tone/scripts/tone.mjs`（离线 CLI 1.24 MB，内嵌 171 组件 / 362 token / 11 原则 / 24 规则 / 5 配方 / 5 scaffold）、`skills/nsh-tone/references/{principles,audit,components,components.zh,tokens,recipes}.md`、`skills/nsh-tone/data/{components,tokens}.json`。
- 主题管线：`scripts/build-theme.ts` 新增 `buildTokenValues()` → `packages/tone/theme/token-values.json`（362 token 全部解析 `light`/`dark`/`family`/`source`；color 149、typography 37、motion 34、glass 26、elevation 19、layout 97）；`theme/schema/semantic.ts` 新增 `TONE_THUMB_SHADOW_TOKENS`（Tone `--tone-control-thumb-shadow` / `--tone-switch-thumb-checked-shadow` light/dark 原值）；`scripts/tone.mjs` `sliceTokens()` 读 token-values 兜底并输出 `family`/`source`、新增 `--family` 过滤（全部 362 token 不再 `undefined`）。
- 提交：`f2c36d1 feat(theme): generate token-values.json resolving all 362 Tone tokens`、`da7b97b test(audit-cli): tolerate fewer than 5 actionable queue items in handoff`（队列只剩 4 项时原 `=== 5` 断言失败）、`724b45d feat(skill): add self-contained nsh-tone agent skill, offline CLI and token values`。
- 验证：`node --test tests/skill.test.ts` 7/7；`tests/theme.test.ts` 7/7；`tests/audit-cli.test.ts` 7/7；合并 8 个 Node 套件 43/43；`node scripts/build-theme.ts --check` / `build-skill.mjs --check` / `gen-docs.mjs --check` 通过；`node scripts/tone.mjs audit` 727 文件 0 违规；skill CLI 在 `/tmp` 审计仓库 `packages/tone/src` + `gallery` `--strict` 727 文件 0 违规、坏文件命中与仓库 `auditSource` 一致；`scaffold` 5 类输出与仓库字节一致且 audit 零违规；全量 `node scripts/run-tests.ts` 首跑 20/21：`tests/components` NSH 套件 687/688——`file-dropzone` 用例因注册表 `docs/registry/workstreams.tsv` 随 W-13 行内容增长（8914→11297 B）而失败（硬编码字节数断言）；修复：新增固定 8914 B 夹具 `tests/components/fixtures/workstreams.tsv` 并让用例指向它（`file-dropzone` 5/5 复跑通过）；`arc-slider` 一项首跑偶发失败、单文件复跑 5/5 通过。
- 环境发现：`node scripts/run-tests.ts` 全量约数分钟（后台运行）；skill CLI 引擎文件豁免需嵌入 `ENGINE_FILES`（仓库 CLI 的路径相对仓库根，从 `/tmp` 审计需按绝对路径后缀匹配）。

### 2026-12-28 — P4 `W-12` 文档站完成（D-182）
- 条目：`W-12` 文档站（workstream）→ done；strict gate 184/222 → **185/222**，workstreams 14/18。
- 新增：`docs-site/`（Astro 7.5.3 项目：`astro.config.mjs`、`package.json`、`bun.lock`、`src/{content.config.ts,lib,layouts,components,pages,styles,generated,capture/pages,tests}`、`player/{index.html,player.js}`、`public/favicon.svg`、`.gitignore`、`tests/docs.test.ts`）、`scripts/gen-docs.mjs`、`scripts/build-demos.mjs`、`tests/docs-site.test.ts`、`docs/docs-site.md`、`docs/screenshots/docs-site/{home,components,tokens,playground,component-light,component-dark,component-zh,genui}.png`。
- 内容修复：`docs-site/src/content/api/*.en.md` / `*.zh.md` 中 140 篇 `description` 未加引号且含 `: ` 导致 Astro YAML 解析失败 → 改为 JSON 双引号字符串（内容不变）。
- 构建 / 验证：`node scripts/gen-docs.mjs --check`（171 entries）；`scripts/build-demos.mjs` 生成 171 demo + `lib/nsh-tone.js` → `public/play/`（~154 MB，不入库）；`bunx --bun astro build` 354 页（~5 s，`dist/` 约 194 MB）；`cd docs-site && bun test tests` 11/11（内容 + 产物）；`node --test tests/docs-site.test.ts tests/{gallery,look-guard,package,icons,audit-cli}.test.ts` 29/29；`node scripts/tone.mjs audit` 727 文件 0 违规；headless Chrome 实测组件页亮/暗与主题同步、中文页、Playground 编译运行与错误输出。
- 环境发现：registry.npmjs.org 直连 TLS 不稳（`bun` 报证书错误），`bun install` 用 `NPM_CONFIG_REGISTRY=https://registry.npmmirror.com/` 并把 `bun.lock` URL 还原为 npmjs；`nsh build` 要求图片在应用目录内（复制 gallery 到 `.play-build/`）；`nsh_compile` 不改写模块说明符（Playground 经 `imports` 映射 `nsh-tone` → `play/lib/nsh-tone.js` 并用运行时 facade 解析 `nsh`/`nsh/base`）；`~/.nsh/runtime/web` 的 wasm 无 `nsh_compile`，`nsh-playground.wasm` 由 vendor fork `cargo build --profile web … --features compiler --target wasm32-unknown-unknown` 构建（~3 分钟）；`nsh-playground.wasm`（21 MB）与 `nsh.wasm` 由 `scripts/build-demos.mjs` 从 `NSH_DOCS_PLAYGROUND_WASM`/`NSH_DOCS_BROWSER_WASM` 复制，本地未构建时 Playground 显示提示。
- 待办：`docs-site/public/play/` 与 `dist/` 需按 `docs/docs-site.md` 重新生成；未做 Pagefind、Edit on GitHub、中文 llms-full。

### 2026-12-28 — P3 恢复批次：`empty-state` / `split-pane` / `app-shell` / `page-header` / `settings-section`（D-176..D-181）
- 条目：5 个恢复的 P3 pattern 全部 → done；strict gate 179/222 → **184/222**，P3 12/44，entries 166/204。
- 做法：用户 2026-12-28 指示「core overlay navigation feedback 做整齐就可以了，你把这个记录，我还想尽快做完，简化验证，你可以多agent一起」——3 个并行子代理实现（empty-state；split-pane；app-shell + page-header + settings-section），主代理负责 barrel、类型修复、gallery 演示 / 截图 / 双语文档 / TSV / 门禁 / 提交。
- 新增：`packages/tone/src/looks/{empty-state,split-pane,app-shell,page-header,settings-section}.ts`、`packages/tone/src/ui/{...}.tsx`、`tests/components/{...}.test.tsx`（4/4、5/5、4/4、3/3、3/3 → 19/19）、`tests/components/entries/{...}.tsx`、`gallery/src/demos/{...}.tsx`（前缀 `demo-ems-`、`demo-spl-`、`demo-ash-`、`demo-pgh-`、`demo-set-`）、`gallery/src/shots/{...}.tsx`、`docs-site/src/content/api/{...}.{zh,en}.md`（order 167–171，group core）、`docs/screenshots/{...}/{light,dark}.png`（800×560 / 540 / 460 / 260 / 360）、`gallery/App.tsx` 5 张新卡片 + `gallery/App.test.tsx` 5 条聚焦测试（5/5）。
- Gallery/截图：5 张卡片置于 Image Compare 之后；gallery 视口高度 43680 → 45660（`gallery/App.test.tsx` 88 处、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×45660）并目检底部浅/深色卡片与 footer（y=45123）完整；empty-state 演示的搜索卡片改为非 compact 后重拍。
- 类型 / audit 修正：split-pane 内联 `pointerEvents` 样式加 `as ViewStyle`；`ToneAppShell` 标签栏 `position` 改用 `BOTTOM_TAB_BAR_FIXED`（避免 TONE-021 字面量 `fixed`）；split-pane 演示提示文字 11pt → 12pt（TONE-009）；audit 727 文件 0 MUST / 0 SHOULD。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 0 违规；`node --test tests/{look-guard,gallery,icons,audit-cli,package}.test.ts` 23/23；`node scripts/progress.mjs --check --strict` PASS（184/222）；组件测试 19/19；gallery 5 条演示测试 5/5；10 张组件截图 10/10 重拍通过（web）；全量 harness `node scripts/run-tests.ts` → **ALL PASS 21/21**（含 gallery 314s、tests/components 102s，本轮无 arc-slider 偶发超时）。
- 事故与还原：`nsh test --filter` 多个 `--filter` 未全部生效，首次重拍五件套截图时误跑全量 Screenshots 套件，把 89 张既有截图按当前浏览器输出重写（616 高 / 420 高等，与 `tests/gallery.test.ts` 期望不符）；已 `git checkout --` 还原这 89 张，仅保留新增 10 张与 gallery 2 张，`tests/gallery.test.ts` 4/4 通过。教训：重拍指定截图用临时探针逐条打开或核对 `git status` 仅含预期文件。
- NSH 发现：`app.viewStyle` 不报告 `clipPath`/`width`/`transform`；多个 `--filter` 参数未按预期只选中指定用例（实测跑了全量 Screenshots 套件）；子代理写的相对导入 `../../../packages/tone/src/...` 统一改为 `nsh-tone`。

### 2026-12-28 — 用户范围裁剪：全部 patterns / editorial-blocks 砍掉（D-174 追加）
- 用户指示「block 部分都砍掉」「他文档页的 patterns 我都不想要」「editorial-blocks 里的我都不要 都砍掉」：P3 剩余 33 条可做 pattern（含进行中的 `image-compare`，及 `split-pane`、`app-shell`、`page-header`、`settings-section`、`empty-state`、`shortcut-recorder`、`property-inspector`、`master-detail`、`notification-center`、`activity-feed`、`kanban-board`、`permission-matrix`、`api-key-list`、`pricing-table`、`editorial-hero`、`indexed-list`、`feature-stage`、`directory-bar`、`showcase-card`、`action-tile`、`marquee`、`slash-menu`、`annotation-thread`、`document-header`、`bookmark-card`、`editorial-section`、`directory-header`）+ 10 个整页 Blocks 共 38 条统一置 `blocked`（notes `user-cut 2026-12-28`），`animated-icon` 并入；`image-compare` 进行中准备（新增 `move-horizontal`/`image-off` SVG 并重建的 `lucide-icons.ts`）已回滚，图标子集仍 70；`nsh-tone/blocks` 继续保留为空模块 + 注释；`PLAN.md`、`docs/packaging.md`、`packages/tone/README.md` 同步；`node scripts/progress.mjs --check --strict` → 0 违规（178/222 done，39 blocked）；audit 703 文件 0 违规；audit-cli/package/icons 16/16 通过。

### 2026-12-27 — P3 `shortcut-sheet`（快捷键速查表）完成
- 条目：`shortcut-sheet`（P3 pattern，ToneShortcutSheet，bucket overlay）→ done；strict gate 178/222。
- 新增：`packages/tone/src/looks/shortcut-sheet.ts`、`packages/tone/src/ui/shortcut-sheet.tsx`（looks/ui barrel 导出）、`tests/components/shortcut-sheet.test.tsx`（4/4）、`tests/components/entries/shortcut-sheet.tsx`、`gallery/src/demos/shortcut-sheet.tsx`（前缀 `demo-ss-`）、`gallery/src/shots/shortcut-sheet.tsx`、`docs-site/src/content/api/shortcut-sheet.{zh,en}.md`（order 165，group core）、`docs/screenshots/shortcut-sheet/{light,dark}.png`（800×600）。
- Gallery/截图：新卡片置于 Cascader 之后（"Shortcut Sheet 快捷键速查表"：Provider 注册 `mod+k` / `mod+b` / 和弦 `g c` / 裸 `t`，摘要卡片、打开按钮、区域切换、状态与最近动作行）；原生探针 footer y=42735，视口高度 43250 → 43560（`gallery/App.test.tsx`、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts` 全量替换），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×43560）并目检底部浅 / 深色新卡片与 footer 完整；`gallery/App.test.tsx` 新增 2 条聚焦测试（注册数 / 打开 / 分组行与扩展条目 / 即时过滤 / 关闭 / `?` 开关 / 中文文案；深色 token）。
- 测试：`shortcut-sheet.test.tsx` 4/4（foundation 常量 / 键帽格式化 / keystroke 映射 / 文案覆写 / 条目合并 / 过滤 / look；浅色 448pt 对话框几何 / 分组 / 行 / 键帽 / 和弦连接词 / 过滤 / 空态 / Escape 经 Provider 关闭 / 重开清空；keymap 单键 / 和弦 800ms / 禁用忽略 / `mod+shift+s` / `?` 与 `mod+/` 开关优先 / 输入保护 / `allowInInput`；中文 / `isMac` / 独立模式 / 深色 token）。
- NSH 发现：`keymap.bind` 同一 keystroke 最新绑定优先（默认开关末尾绑定覆盖先前注册的同键绑定）；`useToneShortcut` 的 `Live` 字段须在 `effect` 内 `read()` 读取并在变化时重注册；输入类测试用 `app.type` 写入、`app.value` 读取；`ToneKbd` 键帽 testID 为 `${testID}-cap-0`；宿主 `Text` / `ToneKbd` 不接受 `key` prop；`ToneDialog` 渲染在窗口根级 overlay 中，测试等待 `-body` 而非主树上的 `-card`；gallery 根页面存在全局 Escape 监听时，弹窗内 Escape 关闭测试改用关闭按钮或再次按 `?`（独立 fixture 与 `ToneDialog` 的 Escape 关闭已验证正常）。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 703 文件 0 违规；look-guard/gallery/icons/audit-cli 19/19；full harness 20/21（仅 `tests/components: nsh test` 中 666 条 665 通过 / 1 失败——失败项是既有已提交的 `arc-slider.test.tsx`「keyboard stepping, readOnly/disabled gating, form value and instant tooltip」在整套并发运行时 `as-form-slider-tooltip` 1000ms 等待偶发超时，单文件复跑 5/5 通过，整套 3 次复跑 2 次 666/666 通过 1 次仅同一用例失败，与 `shortcut-sheet` 无关；`shortcut-sheet.test.tsx` 4/4 单独通过）。

### 2026-12-27 — P3 `cascader`（级联选择器）完成
- 条目：`cascader`（P3 pattern，ToneCascader，bucket form）→ done；strict gate 177/222。
- 新增：`packages/tone/src/looks/cascader.ts`、`packages/tone/src/ui/cascader.tsx`（looks/ui barrel 导出）、`tests/components/cascader.test.tsx`（6/6）、`tests/components/entries/cascader.tsx`、`gallery/src/demos/cascader.tsx`（前缀 `demo-cas-`）、`gallery/src/shots/cascader.tsx`、`docs-site/src/content/api/cascader.{zh,en}.md`（order 164，group form）、`docs/screenshots/cascader/{light,dark}.png`（800×460）。
- Gallery/截图：新卡片置于 Date Time Picker 之后（"Region finder 区域选择"：受控部署区域细线多列、changeOnSelect、悬停展开、强制底部抽屉、区域与打开切换、状态与最近动作行）；gallery 视口高度维持 43250（原生探针 footer y=42448，新卡片 y=42170..42417 未被裁切），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×43250）并目检底部浅 / 深色新卡片与 footer 完整；`gallery/App.test.tsx` 新增 2 条聚焦测试（浅色多列 / changeOnSelect / 悬停 / 中文切换；深色 token 与抽屉面包屑下钻）。
- 测试：`cascader.test.tsx` 6/6（foundation 常量 / 路径 / 列 / 移动层级 / 键盘目标 / 抽屉判定 / 文案 / look；浅色触发器 / 框架 / 尺寸 / 禁用 / 错误 / 空态 / 中文 / 表单；桌面弹层几何 / 语义 / 悬停 / 叶子提交关闭 / 清除；桌面键盘 / changeOnSelect / 悬停展开 / 受控打开原因；底部抽屉面包屑 / 返回 / 全部 / 面包屑下钻 / 列表键盘 / 空态 / mobileTitle / 窄视口回退 / mobileSheet=false；中文 / 深色 / ToneForm 提交）。
- NSH 发现：组件体只运行一次，动态列 / 面包屑 / 列表行必须以响应式表达式重建；`focusable={false}` 的 `View` 不接收按压，抽屉列表键盘测试通过按压 `crumb-all` 后组件显式聚焦列表；`e.clickCount === 0` 可识别键盘激活并把焦点移入分支子列；`Scroll` 不接受 `key` prop；`ref` 回调重建时不保证收到 `null`，仅登记有节点。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 697 文件 0 违规；look-guard/gallery/icons/audit-cli 19/19；full harness 21/21 ALL PASS（见 D-172）。

### 2026-12-27 — P3 `date-time-picker`（日期时间选择器）完成
- 条目：`date-time-picker`（P3 pattern，ToneDateTimePicker，bucket form）→ done；strict gate 176/222。
- 新增：`packages/tone/src/looks/date-time-picker.ts`、`packages/tone/src/ui/date-time-picker.tsx`（looks/ui barrel 导出）、`tests/components/date-time-picker.test.tsx`（5/5）、`tests/components/entries/date-time-picker.tsx`、`gallery/src/demos/date-time-picker.tsx`（前缀 `demo-dtp-`）、`gallery/src/shots/date-time-picker.tsx`、`docs-site/src/content/api/date-time-picker.{zh,en}.md`、`docs/screenshots/date-time-picker/{light,dark}.png`（800×600）。
- Gallery/截图：新卡片置于 Filter Bar 之后（"Scheduled publish 定时发布"：受控 15 分钟选择器、受限 "Maintenance window"、强制移动面板、区域与打开切换、状态与最近动作行）；gallery 截图高度与测试视口由 41900 统一提到 43250（`gallery/App.test.tsx` 80 处、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`；原生探针 footer y=43173）。
- 测试：`date-time-picker.test.tsx` 5/5（foundation 解析 / 格式化 / 夹紧 / 列选项 / 文案 / look；桌面触发器与弹层几何 / 预设 / 滚轮 / 此刻 / 清除；日历选日 / 受限 / 12 小时 / 秒 / 键盘；移动面板标签 / 触控日历 / 设此刻 / 窄视口；中文 / 深色 / ToneForm）；gallery `App.test.tsx` 2 条（桌面 + 深色 / 移动面板）。
- NSH 发现：`effect` 跟踪打开状态与当前时间以滚动滚轮选中项居中；滚轮选项按下后需显式 `focus()` 以继续键盘操作；标签页按下后需聚焦激活标签；`forceMobileSheet` 优先于 `mobileSheet={false}`（与 Tone `forceMobileSheet || (isMobile && mobileSheet)` 一致）；`windowSize().width` 驱动移动回退。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 693 文件 0 违规；look-guard/icons 8/8；full harness 21/21 ALL PASS。

### 2026-12-27 — P3 `filter-bar`（条件筛选条）完成
- 条目：`filter-bar`（P3 pattern，ToneFilterBar，bucket form）→ done；strict gate 175/222。
- 新增：`packages/tone/src/looks/filter-bar.ts`、`packages/tone/src/ui/filter-bar.tsx`（looks/ui barrel 导出）、`tests/components/filter-bar.test.tsx`（7/7）、`tests/components/entries/filter-bar.tsx`、`gallery/src/demos/filter-bar.tsx`、`gallery/src/shots/filter-bar.tsx`、`docs-site/src/content/api/filter-bar.{zh,en}.md`（order 162，group form）、`docs/screenshots/filter-bar/{light,dark}.png`（800×460）；图标子集新增 `filter`、`save`（lucide-static 1.96.0，68→70），生成文件与测试计数同步。
- Gallery/截图：新卡片置于 Field Group 之后（"Release board filters"：状态 / 优先级 / 标题 / 分数 / 标签字段，Open / P0 视图 + 实时保存 / 删除，芯片运算符循环与行内编辑，且/或，添加弹层，语言切换，查询快照与状态行；前缀 `demo-flt-`，避免与 floating-bar 的 `demo-fb-` 冲突）；gallery 截图高度与测试视口由 41500 统一提到 41900（`gallery/App.test.tsx` 80 处、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×41900，底部目检浅/深色新卡片与 footer 完整无裁切）；`gallery/App.test.tsx` 新增 3 条聚焦测试（视图 / 芯片 / 运算符循环 / 添加弹层 / 逻辑；保存 / 删除 / 中文；深色 token），原生与 Web 均通过。
- 测试：`filter-bar.test.tsx` 7/7（foundation 编解码 / 默认运算符 / 文案 / look；芯片 / 运算符循环 / 逻辑切换 / 移除 / 清空 / 视图条；已保存视图选择 / 删除 / 本地保存 / 非受控添加；深色 token；添加弹层全流程；行内编辑；中文语言）。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 691 文件 0 违规；look-guard/gallery/icons 12/12；gallery filter-bar 3 条 web 测试通过。
- 关键发现（详见 D-170）：`ToneSegmentedControl` 的 `options` 不是响应式（挂载时读取一次），因此已保存视图条在视图列表变化时需重新挂载或改成分段项派生；`accessibilityState.selected` 在 `role="option"` 上返回布尔值，而 `pressed` 在 `role="button"` 上返回字符串（`"true"`/`"false"`）；`TonePopover` 的触发器按钮按 testID 需按内部节点 id 定位；gallery 整页视口高度需同时覆盖原生与 Web 的行高差异（本轮 41900）。

### 2026-12-27 — P3 `field-group`（表单项分组）完成
- 条目：`field-group`（P3 pattern，ToneFieldGroup，bucket form）→ done；strict gate 174/222。
- 新增：`packages/tone/src/looks/field-group.ts`、`packages/tone/src/ui/field-group.tsx`（looks/ui barrel 导出）、`tests/components/field-group.test.tsx`（4/4）、`tests/components/entries/field-group.tsx`、`gallery/src/demos/field-group.tsx`、`gallery/src/shots/field-group.tsx`、`docs-site/src/content/api/field-group.{zh,en}.md`（order 161，group form）、`docs/screenshots/field-group/{light,dark}.png`（800×760）。
- Gallery/截图：新卡片置于 Date Range Picker 之后（两列 "Billing profile" 带底线标题、单列 "Shipping address"、可锁定 "Archived contact" 分组、列数 `ToneToggleGroup` 2/1 与锁定 `ToneSwitch`，前缀 `demo-fg-`）；gallery 截图高度与测试视口由 41000 统一提到 41500（`gallery/App.test.tsx` 77 处、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×41500，底部目检浅/深色新卡片与 footer 完整无裁切）；`gallery/App.test.tsx` 新增 2 条聚焦测试（浅色交互、深色 token）。
- 测试：`field-group.test.tsx` 4/4（foundation 常量/响应式列数/look 样式；标题区与几何/两列网格/JSX/禁用上下文/继承 fieldset 锁定/列数切换；`setViewport(500)` 640pt 断点响应；深色 token）。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 687 文件 0 违规；look-guard/gallery/icons 12/12；gallery field-group 2 条 web 测试通过；gallery 视图探针发现 41000pt 视口下卡片底部被裁切（状态行不可见），提高视口后 footer 完整可见；最终因原生（Skia）与 Web 文本行高差异，gallery 高度再提至 41500（原生 footer y=41456，Web 仍完整）。
- 关键发现（详见 D-169）：look getter 作为 `style={look.rootStyle}` 直接传 prop 时只在挂载求值一次、不跟踪信号；需在 JSX 表达式里调用访问器 `style={rootStyle()}`（`const rootStyle = () => look.rootStyle`），而 `style={() => look.rootStyle}` 在 NSH 挂载时被提前求值得到错误值；`ToneFieldset` 的 `disabled` prop 根不透明度在挂载后不响应（上下文是响应的）；`viewStyle` 读回的不透明度为 float（0.449999988），断言用 `toBeCloseTo(0.45, 2)`；测试探针必须放在 `tests/components/` 或 `gallery/.shots/` 目录内才能被 `nsh test` 打包。

### 2026-12-27 — P3 `date-range-picker`（日期范围选择）完成
- 条目：`date-range-picker`（P3 pattern，ToneDateRangePicker，bucket form）→ done；strict gate 173/222；`animated-icon` 按用户要求不做原生微动效、已从 P3 队列移至 P5 最后（notes 记录原因：Tone 为 Framer Motion SVG pathLength/`d` 变形，NSH Canvas Path2D 不支持动画路径）。
- 新增：`packages/tone/src/looks/date-range-picker.ts`、`packages/tone/src/ui/date-range-picker.tsx`（looks/ui barrel 导出）、`tests/components/date-range-picker.test.tsx`（8/8）、`tests/components/entries/date-range-picker.tsx`、`gallery/src/demos/date-range-picker.tsx`、`gallery/src/shots/date-range-picker.tsx`、`docs-site/src/content/api/date-range-picker.{zh,en}.md`（order 160，group core）、`docs/screenshots/date-range-picker/{light,dark}.png`（800×500）。
- Gallery/截图：新卡片置于 Desktop Titlebar 之后（"Activity window" 受控桌面选择器 + 受限 "Billing period" + 强制移动端底部面板 + 语言 / 打开切换，前缀 `demo-drp-`）；gallery 截图高度与测试视口由 40600 统一提到 41000（`gallery/App.test.tsx` 75 处、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×41000，底部目检浅/深色新卡片与 footer 完整无裁切）；`gallery/App.test.tsx` 新增 3 条测试（双月弹层/预设/草稿、受限与面板与语言、深色 token），原长测试按用户反馈拆成 2 条聚焦测试（每条 1 个关注点，避免 30s 超时）。
- 测试：`date-range-picker.test.tsx` 8/8（foundation 纯函数与 look；桌面触发/徽章/弹层布局与预设；两次点击草稿预览/排序/受限禁用/自定义预设/谓词；语言切换/受控 open；键盘漫游焦点含 PageUp/PageDown 翻月；移动面板与 `mobileSheet={false}`；`setViewport(600)` 窄屏切换；深色 token）。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 683 文件 0 违规；look-guard/gallery/icons 12/12；gallery date-range-picker 3 条 web 测试通过。
- 关键发现（详见 D-168）：按下日期后需主动设置 `focusIso` 并聚焦以便 Linux 下方向键继续漫游；`PageUp/PageDown` 由 `handleDayKeyDown` 固定翻视图；`Popover` 重开后布局树瞬时为空，月份断言用文本等待；`ToneSheet` 内容节点为 `-sheet-content`；删除线在 `spanStyle` 中为 `lineThrough: true`。

### 2026-12-27 — P2 `desktop-titlebar`（桌面端标题栏）完成
- 条目：`desktop-titlebar`（P2 pattern，ToneDesktopTitlebar，bucket core/navigation）→ done；strict gate 172/222。
- 新增：`packages/tone/src/looks/desktop-titlebar.ts`、`packages/tone/src/ui/desktop-titlebar.tsx`（looks/ui barrel 导出）、`tests/components/desktop-titlebar.test.tsx`（4/4）、`tests/components/entries/desktop-titlebar.tsx`、`gallery/src/demos/desktop-titlebar.tsx`、`gallery/src/shots/desktop-titlebar.tsx`、`docs-site/src/content/api/desktop-titlebar.{zh,en}.md`（order 159，group core）、`docs/screenshots/desktop-titlebar/{light,dark}.png`（800×400，`initialSearch`）、`gallery/App.tsx` 新卡片 + `gallery/App.test.tsx` 两条交互测试、`gallery/.shots/Screenshots.test.tsx` 两张截图测试、`tests/gallery.test.ts` `["desktop-titlebar", 800, 400]`、`scripts/screenshot.ts` 两项目标；`packages/tone/src/looks/kbd.ts` 新增 `ToneKbd variant="plain"`（无键帽外框、faint 墨色 12/500），`tests/components/entries/kbd.tsx` 与 `kbd.test.tsx` 同步（2/2）。
- Gallery/截图：新卡片置于 Pull Refresh 之后，700 宽 Tone Studio 编辑器窗口（`viewportWidth={700}` 保证 `sm` 断点显示副标题与快捷键）；gallery 内容底部到 footer 约 40156，截图高度与测试视口由 40100 统一提到 40600（`gallery/App.test.tsx` 72 处、`gallery/.shots/Screenshots.test.tsx`、`tests/gallery.test.ts`），重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×40600，底部目检浅/深色新卡片与 footer 完整无裁切）。
- 测试：`desktop-titlebar.test.tsx` 4/4（foundation：常量/平台与语言解析/聚焦透明度/`sm` 断点/圆点着色/各平台·聚焦·宽度·语言·额外样式 look；静态浅色：macOS 原生占位、模拟圆点 [13,231,78,12] 每圆 12×12、标题块、Back/Share、300×26 搜索与快捷键、Windows 控制组 91pt 宽与 28×24 按钮、`none`/裸卡片、500pt 窄栏隐藏副标题与快捷键；交互：搜索悬停边 #717176ff + 文案 ink、按下日志、左右节点、模拟卡片搜索、聚焦 0.75 + 圆点 muted、zh 控制名称、平台循环、Windows 按下与悬停填充、标题切换、移除搜索、原生切换圆点、窄断点；深色：栏/底边/阴影/标题/搜索/悬停/圆点/分隔线/关闭 danger-solid）；`kbd.test.tsx` 2/2。
- 验证：`nsh check tests/components`、`nsh check gallery` 通过；`node scripts/tone.mjs audit` 679 文件 0 违规；look-guard/gallery/icons 12/12；`node scripts/run-tests.ts` 21/21 ALL PASS。
- 删除临时探针 `gallery/.shots/_probe-dt*.test.tsx`。

### 2026-12-27 — P2 `pull-refresh`（下拉刷新）完成
- 条目：`pull-refresh`（P2 pattern，TonePullRefresh，bucket core/fluid-mobile）→ done；strict gate 171/222。
- 新增：`packages/tone/src/looks/pull-refresh.ts`、`packages/tone/src/ui/pull-refresh.tsx`（looks/ui barrel 导出）、`tests/components/pull-refresh.test.tsx`（7/7）、`tests/components/entries/pull-refresh.tsx`、`gallery/src/demos/pull-refresh.tsx`、`gallery/src/shots/pull-refresh.tsx`、`docs-site/src/content/api/pull-refresh.{zh,en}.md`、`docs/screenshots/pull-refresh/{light,dark}.png`（800×430，`initialRefreshing` 刷新态捕获）、`gallery/App.tsx` 新卡片 + `gallery/App.test.tsx` 两条交互测试、`gallery/.shots/Screenshots.test.tsx` 两张截图测试、`tests/gallery.test.ts` `["pull-refresh", 800, 430]`、`scripts/screenshot.ts` 两项目标；重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×40100，底部目检正常）。
- 测试：`tests/components/pull-refresh.test.tsx` 7/7（常量/文案/阻尼/透明度/旋转/偏移/状态/准入/动效/全部 look 样式；浅色静态几何与按钮/指示器/兜底槽/a11y；linux 触摸短拉回弹 + 越阈刷新 + 异步回落 + spinner/禁用/回弹；iOS 原生 `dragAndHold`/`drop` 与高列表滚动 `app.scroll`；刷新按钮、键盘 Tab 聚焦露出/Shift+Tab/Enter、鼠标门控与 allowMouse、禁用拒绝、`onRefresh` 拒绝、中文/自定义文案、小阈值；减弱/瞬时与深色）；`gallery/App.test.tsx` 新增 2/2；`node scripts/tone.mjs audit` 675 文件 0 违规；look-guard/gallery/icons 12/12；`nsh check tests/components` 与 `nsh check gallery` 无类型错误；strict gate PASS（171/222）；全量 `node scripts/run-tests.ts` 20/21（唯一失败为已知偶发 `arc-slider.test.tsx` 键盘测试，单独重跑 1/1 通过）。
- 关键发现（详见 D-166）：`app.touch` 的 `move` 坐标相对按下目标视图；`dragAndHold`/`drop` 仅在 iOS 等触摸平台驱动 `PanResponder`；滚轮/鼠标拖动不触发下拉（需 `allowMouse` 或触摸）；受控 `refreshing` 让父级按钮与列表刷新态联动；手动时钟下 `press`/`touch` 推进时钟会让 550ms 定时器提前到期，观察中间态用真实时钟 + `waitUntil`。
- 删除了全部临时探针文件（`_probe-*`、`gallery/.shots/_probe.test.tsx`）。

### 2026-12-27 — P2 `swipe-row`（滑动操作行）完成
- 条目：`swipe-row`（P2 pattern，ToneSwipeRow，bucket core/fluid-mobile）→ done；strict gate 170/222。
- 新增：`packages/tone/src/looks/swipe-row.ts`、`packages/tone/src/ui/swipe-row.tsx`（looks/ui barrel 导出）、`tests/components/swipe-row.test.tsx`（5/5）、`tests/components/entries/swipe-row.tsx`、`gallery/src/demos/swipe-row.tsx`、`gallery/src/shots/swipe-row.tsx`、`docs-site/src/content/api/swipe-row.{zh,en}.md`、`docs/screenshots/swipe-row/{light,dark}.png`（800×478）、`gallery/App.tsx` 新卡片 + `gallery/App.test.tsx` 两条交互测试、`gallery/.shots/Screenshots.test.tsx` 两张截图测试、`tests/gallery.test.ts` `["swipe-row", 800, 478]`、`scripts/screenshot.ts` 两项目标；重拍 `docs/screenshots/gallery/{light,dark}.png`（1100×40100，底部目检无裁切）。
- 测试：`tests/components/swipe-row.test.tsx` 5/5（常量/纯函数/全部 look 样式；浅色静态几何与色调、a11y、RTL 轨镜像；拖动阈值/甩动/弹性/点选/前景/外部点击与触摸/兄弟互斥/受控/禁用/前侧轨；键盘 Tab、方向键、Escape、Shift+Tab 进入露出操作、Enter 触发、RTL 键盘；减弱/瞬时作用域、locale 实时翻转、深色 token）；`gallery/App.test.tsx` 新增 2/2；`node scripts/tone.mjs audit` 671 文件 0 违规；look-guard/gallery/icons 12/12；`nsh check tests/components` 与 `nsh check gallery` 无类型错误；strict gate PASS（170/222）；全量 `node scripts/run-tests.ts` 21/21 ALL PASS。
- 关键发现（详见 D-165）：TSX 组件体内调用并读取响应式信号的顶层子表达式会被当作动态绑定而重建整棵子树（含 `PanResponder` 处理与 ref、`Overlay` 邻居输入路径），导致“关闭后立即拖兄弟行/键盘打开后按键失效”；改为静态 JSX + `If`/`Each`/访问器绑定后全部通过。前景 `onPress` 不再用 `clickCount` 过滤（键盘 Enter/Space 为 `clickCount: 0`）。
- 删除了全部临时探针文件（`_probe-*`、`gallery/.shots/_probe.test.tsx`）。

### 2026-12-27 · `action-sheet` P2「底部操作表」ToneActionSheet（D-164）

- 读档：`--next 5` 第一项 `action-sheet`；`--set action-sheet in_progress`。
- Look：新增 `packages/tone/src/looks/action-sheet.ts` —— 类型 `ActionSheetPhase`、`ActionSheetItemState`、`ActionSheetMotionSpec`、`ActionSheetLookOptions`、`ActionSheetLook`；常量 `ACTION_SHEET_*`（gap 10、maxWidth 672、action 48/16/12/gap 10/icon 16/disabled 0.45、cancel 46/20/scale 0.98、transition 110、panel 20、body top 16 / min bottom 16 / close end 56、header 8/12/gap 12/copy gap 2/close inset 12、handle 36×4 radius 9999 pad 10/4/32、contained 86% / floating 85%、heading tracking −0.015、description leading 1.75）；解析 `resolveActionSheetCancelLabel`、`resolveActionSheetCloseLabel`、`resolveActionSheetHandleLabel`、`resolveActionSheetLabel`、`actionSheetBodyPaddingBottom`、`resolveActionSheetMotion`（300/220/220/110、减弱 120、瞬时 0）、`actionSheetLook`（纸面/模态弹出层/模态纸面/contained 层与遮罩/阶段 motionStyle/抓取区与药丸/标题栏/标题描述/关闭槽/主体内容/操作组/操作行与 hover·active/图标槽·色调/标签/Cancel 与 hover·active/聚焦环）。
- UI：新增 `packages/tone/src/ui/action-sheet.tsx` —— `ToneActionSheet`（props `open`/`onClose`/`title`/`description`/`actions`/`cancelLabel`/`contained`/`locale`/`class`/`className`/`testID`/`style`/`backdropStyle`；`ToneActionSheetItem { id, label, icon?, destructive?, disabled?, onSelect }`）；非 `contained` 走 `nsh/base` `Sheet`（`side="bottom"`、`autoFocus={false}`、Escape/遮罩关闭、关闭拖拽、抓取条 `look.handleAreaStyle` + `look.handleStyle`、`popupStyle=look.modalPanelStyle`、纸面 `-root` `modalPaperStyle`、`onOpenChange` 关闭→`onClose`）；`contained` 自绘绝对层 + `tone-scrim` 遮罩 + 阶段机（entering→shown→exiting→hidden、卸载计时、`keymap.bind("escape", …, { when: "always", overFocused: true })`）、`role="dialog"` 面板 + 抓取区；操作行 `Button`（`icon` 内置名渲染 16pt `ToneIcon` 着色 / 自定义节点；禁用拒绝；`onPress` 先 `onClose` 再 `onSelect`）；`Scroll` 隐藏滚动条主体、`-group` 操作组、Cancel `Button`；重导出常量/函数/类型、`ActionSheet`/`ActionSheetProps`/`ActionSheetItem` 别名与默认导出；looks/ui barrel 导出。
- 图标：新增 `theme/icons/lucide/archive.svg`（lucide-static 1.96.0），`node scripts/build-icons.ts` 重建（68 icons / 42 native keys）；`tests/icons.test.ts`、`tests/icons-check/App.test.tsx`、`tests/package-check/App.test.tsx` 计数 67→68。
- 测试：`tests/components/action-sheet.test.tsx` 5/5 + `tests/components/entries/action-sheet.tsx`（主框架 340×440、contained 默认关；reduced 无标题/reduced plain 容器；模态/plain/zh 模态）；排查修正：`viewStyle` 部分边框以 `borderWidths`/`borderColors` 四元数组暴露（[上,右,下,左]），高端点用具体节点 testID 的 span 查询避免同名文本歧义，contained 层位于相对容器边框内（内框），模态取消按钮与操作组间 gap 计入组底 1pt 边，`Sheet` 不把 `testID` 暴露为可寻址根故模态以 role/内容 testID 断言，模态遮罩按压在 headless 测试中经背景 View 被覆盖（`ERR_NSH_TEST_COVERED`）而改由 Cancel 验证关闭（遮罩关闭另附说明）；gallery `App.test.tsx` 追加 2 条（浅色交互 + 深色令牌）通过。
- Gallery/截图/文档：新增 `gallery/src/demos/action-sheet.tsx`（340×380 文件卡片舞台：网格背景带（subtle + 1pt border 横纵线）、文件信息、Actions/Open as modal sheet 触发、最近操作行、Locale/Reset、caption/状态条；`demo-acts-` 前缀）、`gallery/src/shots/action-sheet.tsx`（800×578，`initialOpen`）、`gallery/App.tsx` 宽 760 卡片、`gallery/.shots/Screenshots.test.tsx` 浅/深色测试、`tests/gallery.test.ts` 与 `scripts/screenshot.ts` EXPECTED 更新；web 实测生成并目检 `docs/screenshots/action-sheet/{light,dark}.png`（首版舞台 300 高取消按钮被裁→加高至 380 并重拍）与 gallery 尾部裁剪（新卡片与 footer 正常，gallery 保持 1100×40100）；双语文档 `docs-site/src/content/api/action-sheet.{zh,en}.md`（order 156 group core）。
- 门禁：`node scripts/tone.mjs audit` 667 文件 0 违规；look-guard/gallery/icons 12/12；`nsh check tests/components` 与 `nsh check gallery` 通过；`nsh test tests/package-check` 1/1、`nsh test tests/icons-check` 3/3；`progress.mjs --check --strict` PASS（169/222）；全量 `node scripts/run-tests.ts` **21/21 全部通过**。

### 2026-12-27 · P2 `floating-dock`：ToneFloatingDock 悬浮栏
- 实现：新增 `packages/tone/src/looks/floating-dock.ts`（类型 `FloatingDockItemState`、`FloatingDockBadgeState`、`FloatingDockSearchPhase`、`FloatingDockLookOptions`；常量 `FLOATING_DOCK_WRAP_GAP 6`/`WRAP_GAP_WIDE 8`/`NAV_GAP 4`/`NAV_PAD 6`/`BORDER_WIDTH 1`/`LIST_GAP 2`/`ITEM_MIN_HEIGHT 44`/`ITEM_GAP 6`/`ITEM_PAD_Y 6`/`ITEM_PAD_X 12`/`ITEM_PAD_X_COMPACT 6`/`ITEM_MIN_WIDTH 44`/`ITEM_MIN_WIDTH_COMPACT 38`/`LABEL_SIZE 13`/`LABEL_LINE_HEIGHT 16`/`LABEL_WEIGHT 500`/`LABEL_WEIGHT_ACTIVE 600`/`ICON_SLOT 16`/`ICON_SIZE 16`/`BADGE_DOT_SIZE 6`/`BADGE_DOT_END -4`/`BADGE_DOT_TOP -2`/`BADGE_HEIGHT 18`/`BADGE_MIN_WIDTH 18`/`BADGE_PAD_X 4`/`BADGE_END -8`/`BADGE_TOP -6`/`BADGE_FONT_SIZE 12`/`BADGE_FONT_WEIGHT 600`/`BADGE_MAX 99`/`DISABLED_OPACITY 0.45`/`WIDE_BREAKPOINT 640`/`PRESS_SCALE 0.95`/`TRANSITION_MS 110`/`RADIUS 9999`/`SEARCH_MIN_HEIGHT 56`/`SEARCH_PAD 6`/`SEARCH_INNER_H 44`/`SEARCH_CLOSED_W 44`/`SEARCH_OPEN_W 220`/`SEARCH_BTN_OPEN_W 34`/`SEARCH_BTN_H 44`/`SEARCH_FIELDS_MIN_W 186`/`SEARCH_FIELDS_GAP 4`/`SEARCH_FIELDS_PE 2`/`SEARCH_ICON 16`/`SEARCH_CLOSE_ICON 13`/`SEARCH_CLOSE_BTN 44`/`SEARCH_ZOOM_SAFE_FONT 16`/`SEARCH_FIELDS_TRAVEL -6`/`SEARCH_OPEN_MS 370`/`SEARCH_EXIT_MS 110`/`REDUCED_MS 120`；函数 `resolveFloatingDockWide`、`resolveFloatingDockLabel`、`resolveFloatingDockSearchPlaceholder`、`resolveFloatingDockCloseLabel`、`resolveFloatingDockBadge`、`resolveFloatingDockSearchFontSize`、`resolveFloatingDockSearchMotion`、`floatingDockLook`（`wrapStyle` z 40 换行行 gap 6/8 fit-content；`navStyle` popover 胶囊 + shadowPopover + 9999 圆角 + overflow visible；`listStyle` 行 2pt 间距与方向；`itemStyle` 44 最小高 / 舒适 12×6 内距 + 44 最小宽、紧凑 6 / 38 / 胶囊圆角 / 禁用 0.45；`itemHoverStyle` tone-hover；`pillStyle` surface·elevated + shadowXs；`iconSlotStyle`、`iconTint`；`labelStyle` 13pt 600/500；`badgeDotStyle`、`badgeCountStyle`、`badgeTextStyle`；`tooltipBubbleStyle`、`tooltipLabelStyle`；`searchCapsuleStyle`、`searchInnerStyle`、`searchButtonStyle`、`searchButtonHoverStyle`、`buttonActiveStyle 0.95`、`searchIconTint`、`fieldsStyle`、`fieldsMotionStyle`（hidden / entering / shown / exiting：opacity + translateX −6、gentle 弹簧 370、退出 110 exit 缓动、减弱仅 opacity 120、瞬时 0）、`inputStyle`（16/caption、ink、faint、accent、透明无边框）、`inputFocusStyle`、`closeButtonStyle`、`closeIconTint`、`focusVisibleStyle`））
- UI：新增 `packages/tone/src/ui/floating-dock.tsx`（`ToneFloatingDock`、`FloatingDock` 别名与默认导出；View 外层 fit-content 行；`-nav` 导航胶囊 `role="navigation"`；`nsh/base` `Tabs`（indicatorStyle 激活胶囊、listStyle）+ `Tab`（selected/disabled/、label 仅 showLabels、仅图标时 accessibilityLabel 与 tooltip 属性挂 NSH Tooltip 气泡、hoverStyle、focusVisibleStyle）；`-icon` 槽内默认 `square` / 内置图标名 ToneIcon 16pt 着色 / 自定义节点 + 角标；`-label`；搜索胶囊 `-search`（`search-inner`、`-search-toggle` Button 带 expanded/hover/active/focus、`If` 式 `fieldsMounted` 字段行 `-search-fields` 含透明 `Input`（autoFocus、submit、onChange、onKeyDown Escape）与 44pt `-search-close` Button）；受控/非受控 `searchOpen`/`searchValue`、`onSearchOpenChange`/`onSearchChange`、阶段机（entering→shown→exiting→hidden）与 16/32ms 聚焦调度、`keymap.bind("escape", …, { when: "always", forFocus: true })`；`trailingAction`）
- 测试/验证：`tests/components/floating-dock.test.tsx` **5/5** + `tests/components/entries/floating-dock.tsx`、`entries/fd-wide.tsx`（纯逻辑：常量全量 / 宽断点 639·640·undefined·NaN / 地标与占位符与关闭名称 zh·en·显式·空串 / 角标 true·正数·99+·0·负数·NaN / 搜索字号 390·639·640·1200 / 搜索动效正常·减弱·瞬时 / look 宽窄 gap、胶囊令牌、行方向、标签舒适与紧凑、悬停、激活胶囊、图标槽与色调、标签字体、角标圆点与计数、提示气泡、搜索胶囊/内行/按钮/按压/字段行/进入退出与减弱阶段/输入 16 与 14/聚焦/关闭按钮并附加样式；浅色静态 900×900：普通坞 335×58（导航 279×58 + 6 gap + 尾部 48×28）、Tabs 265×44、Home 75×44（12+16+6+29）、Explore 97×44、图标槽与标签盒、popover 底/9999 圆角/border/popover 阴影、标签 600 ink 与 500 secondary、无障碍导航地标与 tablist/tab 选中、搜索坞关闭 345×58（搜索胶囊 58×58、内行 44×44、开关 44×44 无字段）、仅图标坞 196×58 四标签 44×44 无 label 文本、计数角标 22×18 与 99+、禁用 0.45 且无角标内容、label 无障碍名、导航 ariaLabel Quick actions、自定义坞 323×58（节点图标 / 内置图标 / 默认 square、badge 0 无元素、中文地标 悬浮导航栏、自定义占位 查找…、搜索内行 44）、减弱作用域关闭态；交互：按 Explore 选中与日志 changes 1、重复按不调用、悬停填充 #09090b0a 与非激活限定、尾部操作 trailing、仅图标 hover 显示提示气泡（popover、6pt 圆角、Home 文本、悬停填充）、禁用按压抛 ERR_NSH_TEST_DISABLED、搜索打开后内行 130,283 220×44 / 开关 34×44 / 字段行 186×44 / 输入 136×44 / 关闭 44×44 / 胶囊 234×58 / expanded true / 450ms 后字段 opacity 1、输入 edge 更新受控查询与日志、Escape 清空并关闭且字段卸载回 44、宿主按钮重开、输入 dock、关闭按钮清空关闭、搜索坞标签选中 stab:alerts、Locale en→zh→ar 切换地标名与标签；深色 + 减弱：轻型 #1d1d20 胶囊与搜索胶囊、#3f3f44 边、深色 popover 阴影、角标 #fafafa 与文本 #0a0a0b、标签 ink/secondary、中文地标、减弱作用域打开 220/34/186 与字段可见；宽屏 900：仅图标三标签舒适 44×44 → 导航 150×58、带标签坞 345×58 与 8 gap、Home 75×44、中文地标、Explore 圆点与 Alerts 5 计数）；`nsh check tests/components`/`gallery`、audit 663 文件 0 违规、look-guard/gallery/icons 12/12、strict gate PASS（168/222）、全量 `node scripts/run-tests.ts` 21/21
- Gallery/截图/文档：新增 `gallery/src/demos/floating-dock.tsx`（448×282 舞台：Labels on/off、Badge dot/count、Locale、Reset 按钮，页面卡片 Edge Overview / Latency Budget / Alerts 与 3 行数据，底部居中 ToneFloatingDock（searchable、受控 open/query、ariaLabel Dock navigation/主导航）与 caption/状态条；demo 前缀 `demo-fdock-`）、`gallery/src/shots/floating-dock.tsx`（800×460）、`gallery/App.tsx` 宽 760 卡片（hint 去除 &amp; 实体）与 `gallery/App.test.tsx` 交互测试（状态与 caption、舞台 448×282、坞 345×58、导航 279×58 popover/阴影、地标 Dock navigation、tablist、搜索内行 44、圆点、按 Explore 页面与日志、Labels off 纯图标 150×58 与悬停提示、Badge count 5、搜索打开 220/34/186/44、输入 lat、关闭清空关闭、zh 首页/主导航/浮动文案、Reset；深色胶囊/边/阴影/标签；gallery 高度 40100 适配原生/Web 差异）、`gallery/.shots/Screenshots.test.tsx`（gallery 1100×40100 + floating-dock 浅/深色 800×460）、`tests/gallery.test.ts`、`scripts/screenshot.ts` EXPECTED 更新；web 实测截图生成并检查 `docs/screenshots/floating-dock/{light,dark}.png` 与 gallery 尾部裁剪（期间修正演示行布局、修正 App 卡片 hint 的 `&amp;` 实体、按截图后 150 宽紧凑坞期望更新测试）
- 顺带修复：发现 `docs/screenshots/button/{light,dark}.png` 自早前某轮被误移入 `docs/screenshots/breakdown-bar/button/`（内容 sha256 与 HEAD 中 button 截图一致），已归位并删除误置目录（无内容改动；gallery 测试与 strict gate 恢复通过）
- 记录：`docs/decisions.md` 追加 D-163

## 归档索引（2026-12-24 — 2026-12-26 逐条记录标题；全文见 git 历史，实现细节见 `docs-site/src/content/api/<id>.{zh,en}.md` 与 `docs/decisions.md` 索引）

- 2026-12-26 · P2 `bottom-tab-bar`：ToneBottomTabBar 底部标签栏
- 2026-12-26 · P2 `mobile-header`：ToneMobileHeader 移动端导航栏
- 2026-12-26 · P2 `slide-to-confirm`：ToneSlideToConfirm 滑动确认
- 2026-12-26 · P2 `spatial-stage`：ToneSpatialStage / ToneSpatialPin 空间舞台
- 2026-12-26 · P2 `selection-toolbar`：ToneSelectionToolbar 划词悬浮工具栏
- 2026-12-26 · P2 `dynamic-pill`：ToneDynamicPill 灵动状态胶囊
- 2026-12-26 · P2 `fluid-tray`：ToneFluidTray 流体多级托盘
- 2026-12-26 · P2 `scroll-header`：ToneScrollHeader 滚动吸顶玻璃栏
- 2026-12-26 · P2 `progressive-blur`：ToneProgressiveBlur 渐进模糊
- 2026-12-26 · P2 `glass-pill`：ToneGlassPill 玻璃胶囊
- 2026-12-26 · P2 `glass`：ToneGlass 浮层玻璃
- 2026-12-26 · P2 `agent-graph`：ToneAgentGraph 智能体编排图
- 2026-12-26 · P2 `context-tray`：ToneContextTray 上下文用量面板
- 2026-12-26 · P2 `tool-call-card`：ToneToolCallCard 工具调用卡
- 2026-12-26 · P2 `chat-thread`：ToneChatThread 对话流
- 2026-12-26 · P2 `artifact-canvas`：ToneArtifactCanvas 产物分屏画布
- 2026-12-26 · P2 `agent-plan-card`：ToneAgentPlanCard 任务规划清单
- 2026-12-26 · P2 `sources-bar`：ToneSourcesBar 引用来源条
- 2026-12-26 · P2 `token-meter`：ToneTokenMeter Token 用量条
- 2026-12-26 · P2 `agent-tree`：ToneAgentTree 多智能体执行树
- 2026-12-26 · P2 `diff-viewer`：ToneDiffViewer 代码差异视图
- 2026-12-26 · P2 `inline-review`：ToneInlineReview 行内修订审阅
- 2026-12-26 · P2 `reasoning-panel`：ToneReasoningPanel 推理过程面板
- 2026-12-26 · P2 `stream-markdown`：ToneStreamMarkdown 流式 Markdown
- 2026-12-26 · P2 `chart-sync-provider`：ToneChartSyncProvider 多图联动
- 2026-12-26 · P2 `chart-card`：ToneChartCard 图表卡片
- 2026-12-26 · P2 `radial-gauge`：ToneRadialGauge 环形仪表盘
- 2026-12-26 · P2 `funnel-chart`：ToneFunnelChart 转化漏斗图
- 2026-12-26 · P2 `matrix-heatmap`：ToneMatrixHeatmap 二维矩阵热力图
- 2026-12-26 · P2 `combo-chart`：ToneComboChart 柱线组合图
- 2026-12-26 · P2 `breakdown-bar`：ToneBreakdownBar 占比分段条
- 2026-12-26 · P2 `heatmap-grid`：ToneHeatmapGrid 热力矩阵图
- 2026-12-26 · P2 `sparkline`：ToneSparkline 迷你趋势线
- 2026-12-26 · P2 `donut-chart`：ToneDonutChart 环形图
- 2026-12-26 · P2 `bar-chart`：ToneBarChart 柱状图
- 2026-12-26 · P2 `line-area-chart`：ToneLineAreaChart 折线面积图
- 2026-12-26 · P2 `virtual-data-grid`：ToneVirtualDataGrid 虚拟滚动网格
- 2026-12-26 · P2 `avatar`：ToneAvatar 与 ToneAvatarGroup
- 2026-12-25 · P2 W-15：SDK behaviors 对照与保留
- 2026-12-25 · P2 W-14（第 5c 步 + 收尾）：OpenUI 兼容桥与 W-14 done
- 2026-12-25 · P2 W-14（第 5b 步）：AG-UI SSE 与运行时适配器
- 2026-12-25 · P2 W-14（第 5a 步）：A2UI 1.0 双向适配器
- 2026-12-25 · P2 W-14（第 4 步）：GenUI 8 渠道编译器
- 2026-12-25 · P2 W-14（第 3b 步）：扩展 33 组件 NSH 注册表（`toneRegistry` 59 组件）
- 2026-12-25 · P2 W-14（第 3a 步）：NSH GenUI 渲染器 + 核心组件注册表
- 2026-12-25 · P2 W-14（第 2 步）：GenUI Tone catalog（零 Zod）
- 2026-12-25 · P2 W-14（第 1 步）：GenUI 核心引擎移植（core runtime）
- 2026-12-25 · P1 组件 #116：`wheel-picker`（ToneWheelPicker / ToneWheelPickerSheet）
- 2026-12-25 · P1 组件 #115：`animated-list`（ToneAnimatedList / ToneAnimatedItem）
- 2026-12-25 · P1 组件 #114：`page-transition`（TonePageTransition）
- 2026-12-25 · P1 组件 #113：`transition-panel`（ToneTransitionPanel）
- 2026-12-25 · P1 组件 #112：`qr-code`（ToneQrCode）
- 2026-12-25 · P1 组件 #111：`rolling-number`（ToneRollingNumber）
- 2026-12-25 · P1 组件 #110：`progress-ring`（ToneProgressRing）
- 2026-12-25 · P1 组件 #109：`navigation-menu`（ToneNavigationMenu）
- 2026-12-25 · P1 组件 #108：`tour`（ToneTour）
- 2026-12-25 · P1 组件 #107：`signature-pad`（ToneSignaturePad）
- 2026-12-25 · P1 组件 #106：`mention-input`（ToneMentionInput）
- 2026-12-25 · P1 组件 #105：`arc-slider`（ToneArcSlider）
- 2026-12-25 · P1 组件 #104：`presence`（TonePresence + ToneCollapse）
- 2026-12-25 · P1 组件 #103：`morph-card`（ToneMorphCard）
- 2026-12-25 · P1 组件 #102：`hover-highlight`（ToneHoverHighlight）
- 2026-12-25 · P1 组件 #101：`audio-player`（ToneAudioPlayer）
- 2026-12-25 · P1 组件 #100：`sticky-action-bar`（ToneStickyActionBar）
- 2026-12-25 · P1 组件 #99：`list-cell`（ToneListGroup / ToneListCell）
- 2026-12-25 · P1 组件 #98：`number-keyboard`（ToneNumberKeyboard）
- 2026-12-25 · P1 组件 #97：`infinite-scroll`（ToneInfiniteScroll）
- 2026-12-25 · P1 组件 #96：`index-bar`（ToneIndexBar）
- 2026-12-25 · P1 组件 #95：`mobile-search-bar`（ToneMobileSearchBar）
- 2026-12-25 · P1 组件 #94：`thinking-shimmer`（ToneThinkingShimmer）
- 2026-12-25 · P1 组件 #93：`model-switcher`（ToneModelSwitcher）
- 2026-12-25 · P1 组件 #92：`approval-card`（ToneApprovalCard）
- 2026-12-25 · P1 组件 #91：`tool-trace`（ToneToolTrace）
- 2026-12-25 · P1 组件 #90：`chat-message`（ToneChatMessage）
- 2026-12-25 · P1 组件 #89：`prompt-composer`（TonePromptComposer）
- 2026-12-25 · P1 组件 #88：`timeline`（ToneTimeline）
- 2026-12-25 · P1 组件 #87：`kpi-card`（ToneKpiCard）
- 2026-12-25 · P1 组件 #86：`descriptions`（ToneDescriptions）
- 2026-12-25 · P1 组件 #85：`callout`（ToneCallout）
- 2026-12-25 · P1 组件 #84：`status-view`（ToneStatusView）
- 2026-12-25 · P1 组件 #83：`banner`（ToneBanner）
- 2026-12-25 · P1 组件 #82：`alert`（ToneAlert）
- 2026-12-25 · P1 组件 #81：`toc`（ToneToc）
- 2026-12-25 · P1 组件 #80：`sidebar-nav`（ToneSidebarNav）
- 2026-12-25 · P1 组件 #79：`stepper`（ToneStepper）
- 2026-12-25 · P1 组件 #78：`breadcrumb`（ToneBreadcrumb）
- 2026-12-25 · P1 组件 #77：`floating-bar`（ToneFloatingBar）
- 2026-12-25 · P1 组件 #76：`locale-switcher`（ToneLocaleSwitcher）
- 2026-12-25 · P1 组件 #75：`segmented-control`（ToneSegmentedControl）
- 2026-12-25 · P1 组件 #74：`lightbox`（ToneLightbox）
- 2026-12-25 · P1 组件 #73：`transfer`（ToneTransfer）
- 2026-12-25 · P1 组件 #72：`tree-select`（ToneTreeSelect）
- 2026-12-25 · P1 组件 #71：`form`（ToneForm + ToneFieldset + ToneFormField）
- 2026-12-25 · P1 组件 #70：`file-dropzone`（ToneFileDropzone）
- 2026-12-25 · P1 组件 #69：`tag-input`（ToneTagInput）
- 2026-12-25 · P1 组件 #68：`preset-tile`（TonePresetTile + TonePresetTileGroup）
- 2026-12-25 · P1 组件 #67：`checkbox-group`（ToneCheckboxGroup）
- 2026-12-25 · P1 组件 #66：`input-group`（ToneInputGroup + Addon/Text/Button）
- 2026-12-25 · P1 组件 #65：`font-size-control`（ToneFontSizeControl）
- 2026-12-25 · P1 组件 #64：`density-toggle`（ToneDensityToggle）
- 2026-12-25 · P1 组件 #63：`motion-root`（ToneMotionRoot）
- 2026-12-25 · P1 组件 #62：`mark`（ToneMark + ToneSealDot）
- 2026-12-25 · P1 组件 #61：`rating`（ToneRating）
- 2026-12-25 · P1 组件 #60：`inline-edit`（ToneInlineEdit）
- 2026-12-25 · P1 组件 #59：`aspect-ratio`（ToneAspectRatio）
- 2026-12-25 · P1 组件 #58：`button-group`（ToneButtonGroup）
- 2026-12-25 · P1 组件 #57：`mobile-nav-stack`（ToneMobileNavStack）
- 2026-12-25 · P1 组件 #56：`prose`（ToneProse）
- 2026-12-25 · P1 组件 #55：`code-block`（ToneCodeBlock）
- 2026-12-24 · P1 组件 #54：`data-table`（ToneDataTable）
- 2026-12-24 · P1 组件 #53：`table`（ToneTable）
- 2026-12-24 · P1 组件 #52：`meter`（ToneMeter）
- 2026-12-24 · P1 组件 #51：`tree-view`（ToneTreeView）
- 2026-12-24 · P1 组件 #50：`collapsible`（ToneCollapsible）
- 2026-12-24 · P1 组件 #49：`pagination`（TonePagination）
- 2026-12-24 · P1 组件 #48：`menubar`（ToneMenubar）
- 2026-12-24 · P1 组件 #47：`command-dialog`（ToneCommandDialog）
- 2026-12-24 · P1 组件 #46：`context-menu`（ToneContextMenu）
- 2026-12-24 · P1 组件 #45：`hover-card`（ToneHoverCard）
- 2026-12-24 · P1 组件 #44：`drawer`（ToneDrawer）
- 2026-12-24 · P1 组件 #43：`confirm-dialog`（ToneConfirmDialog）
- 2026-12-24 · P1 组件 #42：`rich-text-editor`（ToneRichTextEditor）
- 2026-12-24 · P1 组件 #41：`color-picker`（ToneColorPicker）
- 2026-12-24 · P1 组件 #40：`time-picker`（ToneTimePicker）
- 2026-12-24 · P1 组件 #39：`date-picker`（ToneDatePicker）
- 2026-12-24 · P1 组件 #38：`calendar`（ToneCalendar）
- 2026-12-24 · P1 组件 #37：`otp-input`（ToneOtpInput）
- 2026-12-24 · P1 组件 #36：`number-field`（ToneNumberField）
- 2026-12-24 · P1 组件 #35：`sound`（ToneSoundProvider）
- 2026-12-24 · P1 组件 #34：`carousel`（ToneCarousel）
- 2026-12-24 · P1 组件 #33：`split-button`（ToneSplitButton）
- 2026-12-24 · P1 组件 #32：`scroll-area`（ToneScrollArea）
- 2026-12-24 · P1 组件 #31：`toolbar`（ToneToolbar / ToneToolbarGroup / ToneToolbarSeparator）
- 2026-12-24 · P1 组件 #30：`toggle-group`（ToneToggleGroup）
- 2026-12-24 · P1 组件 #29：`toggle`（ToneToggle）
- 2026-12-24 · P1 组件 #28：`stateful-button`（ToneStatefulButton）
- 2026-12-24 · P1 组件 #27：`copy-button`（ToneCopyButton）
- 2026-12-24 · P1 W-11：nshm 打包与 init 脚手架
- 2026-12-24 · P1 W-10：审计 CLI v1（`tone.mjs`）
- 2026-12-24 · P0-8 组件 #26：`skeleton`（ToneSkeleton）
- 2026-12-24 · P0-8 组件 #25：`spinner`（ToneSpinner）
- 2026-12-24 · P0-8 组件 #24：`field`（ToneField）
- 2026-12-24 · P0-8 组件 #23：`label`（ToneLabel）
- 2026-12-24 · P0-8 组件 #22：`kbd`（ToneKbd）
- 2026-12-24 · P0-8 组件 #21：`separator`（ToneSeparator）
- 2026-12-24 · P0-8 组件 #20：`card`（ToneCard）
- 2026-12-24 · P0-8 组件 #19：`badge`（ToneBadge）
- 2026-12-24 · P0-8 组件 #18：`progress`（ToneProgress）
- 2026-12-24 · P0-8 组件 #17：`toaster`（ToneToaster）
- 2026-12-24 · P0-8 组件 #16：`accordion`（ToneAccordion）
- 2026-12-24 · P0-8 组件 #15：`tabs`（ToneTabs）
- 2026-12-24 · P0-8 组件 #14：`dropdown-menu`（ToneDropdownMenu）
- 2026-12-24 · P0-8 组件 #13：`tooltip`（ToneTooltip）
- 2026-12-24 · P0-8 组件 #12：`popover`（TonePopover）
- 2026-12-24 · P0-8 组件 #11：`sheet`（ToneSheet）
- 2026-12-24 · P0-8 组件 #10：`dialog`（ToneDialog）
- 2026-12-24 · P0-8 组件 #9：`combobox`（ToneCombobox）
- 2026-12-24 · P0-8 组件 #8：`select`（ToneSelect）
- 2026-12-24 · P0-8 组件 #7：`slider`（ToneSlider）
- 2026-12-24 · P0-8 组件 #6：`switch`（ToneSwitch）
- 2026-12-24 · P0-8 组件 #5：`radio-group`（ToneRadio / ToneRadioGroup）
- 2026-12-24 · P0-8 组件 #4：`checkbox`（ToneCheckbox）
- 2026-12-24 · P0-8 组件 #3：`textarea`（ToneTextarea）
- 2026-12-24 · P0-8 组件 #2：`input`（ToneInput）
- 2026-12-24 · P0-8 组件 #1：`button`（ToneButton）
- 2026-12-24 · W-09（P0-7）gallery + NSH 测试 harness + 截图脚本
- 2026-12-24 · W-08（P0-9）fork 补效果初版
- 2026-12-24 · W-07（P0-5）字体包与 feature 组织
- 2026-12-24 · W-06（P0-4）图标管线
- 2026-12-24 · W-05 look 基础设施与 10 个 look 家族
- 2026-12-24 · W-04（P0-3）主题运行时与 ThemeController
- 2026-12-24 · W-03（P0-2）theme 生成管线
- 2026-12-24 · W-02（P0-1）fork NSH + 缺口验证 spike
- 2026-12-24 · 建立协议与驾驶舱（未开始 P0）

## NEEDS INPUT

- **P-001 精确库名 / 包名 / 仓库名**：仍以 `nsh-tone` 推进并已公开到 GitHub（`Yuze0101/nsh-tone`，D-186）；若想改名，修改清单 `name` / exports、站点 URL 与安装文档即可。crates.io 版本 `0.1.3` 已发布（D-187）；后续发版见 `docs/release.md` 步骤 7。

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
| 2026-12-24 | `cornerExponent` 的 native 渲染保持 continuous 0.6 近似；精确 native 指数后置 backlog。TSX looks 暂不设置 `cornerExponent`（当前测试用系统 `nsh 0.11.0` 类型无此键），换 fork CLI 后接入 1.75 / 胶囊 1.06 | W-08 fork 初版范围 | **2026-12-28 已失效**：用户决定去掉 `cornerExponent`、不要超椭圆；`vendor/nsh` 同步到上游 `0fbf258` 且零本地修改，Tone 圆角走 NSH 默认（web `superellipse(1.7)` / native 0.6） |
| 2026-12-24 | 当前截图证据用 `nsh test --target web`（真实 web 运行时，1100×1500 PNG）；macOS light/dark 截图在 macOS 节点补拍；Linux `--target linux` 在无显示环境不可用 | 本机为 Linux 无 macOS 宿主，D-012 规定 macOS 首个验收 | macOS 可用时运行 `node scripts/screenshot.ts`（默认 macos） |

## 已知偏差 / 待复核

- `website/modules/tailwind-reference.md` 将容器查询列为不支持，但 `website/docs/tailwind.md` 与 `nsh-core` 源码已实现 `@container`；以源码与 P0-1 spike 实测为准。
- 缺口验证项：NSH `Input` 是否暴露 IME 组合输入状态（`isComposing`）尚未实测（P0-1 第一优先验证）。
