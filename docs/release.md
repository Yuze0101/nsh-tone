# 发布（W-16）：版本策略、Git tag、crates.io 存根与 CHANGELOG

NSH Tone 的发布物是 `packages/tone/` 这个单 TSX nshm（`nsh-tone`，MIT）。本页说明版本规则、两种安装来源（Git tag / crates.io 存根 crate）、`scripts/release.mjs` 的用法和 0.1.2 的实测结果（当前版本 0.1.4）。相关：`docs/packaging.md`（nshm 清单与 `init`）、`CHANGELOG.md`、`docs/decisions.md` D-184。

## 版本策略

- **版本号**：语义化版本 `<major>.<minor>.<patch>`（预发布 `-alpha.N` / `-rc.N` 可用）。库版本以 `packages/tone/nsh.json` 的 `version` 为唯一事实源；Git tag 是 `v<version>`（nsh 的 `tag_version()` 同时接受 `v1.2.3` 与 `1.2.3`，本项目统一带 `v`）。nshm 从 Git 仓库根读取 `nsh.json`，所以 tag 必须打在只含包内容的提交上（见下一节）。
- **0.x 阶段（当前）**：不承诺 API 冻结；破坏性改动升 minor（`0.1.0` → `0.2.0`），新功能升 minor，修复升 patch。拒绝「INITIAL DEVELOPMENT」式随意改动：`0.2.0` 起破坏性变更必须写进 `CHANGELOG.md` 的 `### Changed`，并给出旧/新写法。1.0 后再按 SemVer 常规（破坏性升 major）。
- **NSH 版本**：`nsh.json` 的 `"nsh"` 写最低可用 NSH（当前 `">=0.11"`，由 `W-01..W-16` 实测环境 `nsh 0.11.0 (02c8f4f)` 确定）。升级最低 NSH 只在需要新能力时发生，属 minor 变更并在 CHANGELOG 标明。
- **多版本并存**：同一台机器的 `~/.nsh/nshms/` 按包名 + 版本安装（`nsh-tone/<version>/`），应用在 `nsh.json` `"dependencies"` 写版本要求（如 `"^0.1.0"`），`nsh.lock` 锁定解析结果。
- **工具版本**：审计/skill CLI（`scripts/tone.mjs`、`skills/nsh-tone/scripts/tone.mjs`）与发布助手（`scripts/release.mjs`）有各自独立的 `--version`（`1.0.0` / `0.1.0`），不随库版本号联动。
- **不移动已发布的 tag/版本**：`release.mjs tag` 若发现 `v<version>` 已指向其他提交会直接报错；要发新内容请升版本。

## 安装来源

### 1. Git tag（完整包，含 CJK 字体子路径）

完整包约 62 MiB 展开 / 44.1 MiB 压缩（422 文件；其中 CJK 三套字体的 base64 模块占 ~43 MiB 压缩）。发布分支 `release/nsh-tonenote` 的根就是 nshm 本身（`packages/tone` 的 `git subtree split`），最新 tag `v0.1.4` 打在该提交上（`v0.1.2` 保留指向此前提交）。仓库已公开在 `Yuze0101/nsh-tone`：

```sh
nsh add github:Yuze0101/nsh-tone@^0.1.4      # 或 --tag v0.1.4 固定版本
# 或在仓库检出内用本地路径：
nsh add --path packages/tone
```

nsh 会裸克隆仓库、读取 `refs/tags` 里形如版本的 tag，取 `v0.1.2` 对应的提交并 `git archive` 到 `~/.nsh/nshms/<host>/<owner>/<repo>/0.1.2/`。本地验证方式：把 `release/nsh-tonenote` 与 `v0.1.2` 推到本地裸仓（`git push <bare> refs/heads/release/nsh-tonenote:refs/heads/main refs/tags/v0.1.0:refs/tags/v0.1.0`），在临时应用里 `NSH_HOME=<tmp> nsh add file://<bare>` 即可解析 tag。

### 2. crates.io 存根 crate（精简包：无 CJK 字体子路径）

crates.io 对 `.crate` 有 **10 MiB 默认上传上限**（`crates.io` 源码 `src/config/publish_limits.rs`：`upload_size = 10 * 1024 * 1024`；`cargo` 文档 `publishing.html` 同样写明）。实测完整 `packages/tone`（加同样的空 `Cargo.toml`/`src/lib.rs`）打包后是 **44.1 MiB 压缩 / 61.2 MiB 解压（422 文件）**，超出上限 4 倍多，不能原样发布。

按 nsh 的 TSX nshm 规则（`vendor/nsh/website/docs/nshm.md` §「A TSX nshm」），在 `nsh.json` 旁放 `Cargo.toml` + 空 `src/lib.rs`，crate 只带 TSX 与 `exports`、没有 `#[native_module]` 时，nsh 视为 TSX nshm、不链接 Rust，需要 nsh ≥ 0.9（本项目 `>=0.11`）。`scripts/release.mjs stage` 据此生成存根 crate：

- 复制 `packages/tone` 的全部受版本控制文件（`nsh.json`、`src/**`、`theme/**`、`fonts/**`、`README.md`）；
- **删去 CJK 字体子路径**的 3 个导出（`nsh-tone/fonts/misans`、`harmony`、`oppo`）及对应 6 个源文件（`src/fonts/{misans,harmony,oppo}.ts`、`src/generated/fonts/cjk-*.ts`）；`nsh-tone/fonts/latin`（拉丁三套默认已由主入口加载）与 `nsh-tone/fonts/system`（无文件）保留；
- 写入 `Cargo.toml`（`name = "nsh-tone"`、`version` 与 `nsh.json` 一致、`edition = "2024"`、`license = "MIT"`、`keywords = ["nshm", "nsh", "ui", "design-system"]`、`categories = ["gui"]`、`[workspace]` 自成 workspace）与只含注释的空 `src/lib.rs`；
- 校验：crate 内每个 export 文件存在、CJK 文件未带入、打包后 `.crate` ≤ 10 MiB。

实测（`node scripts/release.mjs stage`）：存根 crate **416 文件、6.3 MiB 解压 / 1.78 MiB（1,868,894 B）压缩**，远低于 10 MiB。`cargo package` 通过（空库编译 + 校验）。

**已发布（2026-12-28）**：`nsh-tone` `0.1.3` 在 crates.io 上（<https://crates.io/crates/nsh-tone/0.1.3>），由 `.github/workflows/release.yml` 的 Release workflow 发布（GitHub Actions run 52313630181，`crates.io` environment 里的 `CARGO_REGISTRY_TOKEN` secret）。`.crate` sha256 `426c8ddf4f18b4b4387850aa7cd87fc20bf317dcff5a181e3efb27444f3f0537`，crates.io 索引 `{"name":"nsh-tone","vers":"0.1.3",…,"yanked":false}`。实测从 crates.io 安装：临时应用 `nsh add nsh-tone@^0.1.3` → 安装 `nsh-tone 0.1.3`（9 个子路径，无 CJK 导出；`src/fonts/` 只带 `index.ts`/`latin.ts`/`register.ts`/`system.ts`）→ 配 `theme.json` + `tailwind` 后 `nsh check` 0 错误、`nsh test` 1/1 通过。本地手动发布（仅当 workflow 不可用时）：

```sh
node scripts/release.mjs stage                 # 生成 dist/nsh-tone-crate/ 并打包校验
cd dist/nsh-tone-crate && cargo publish        # 需要 cargo login 后的 token（CARGO_REGISTRY_TOKEN）
# 之后应用可直接：
nsh add nsh-tone@^0.1.4     # crates.io（不内置 CJK 字体子路径）
```

**取舍**：crates.io 版不含 MiSans / HarmonyOS Sans / OPPO Sans 三个 CJK 字体子路径（`nsh-tone/fonts/system` 与拉丁字体正常）；需要内置 CJK 字体的应用从 Git tag 或本地路径安装完整包。这是硬约束（crates.io 单包 10 MiB），不是遗漏；两者共用同一份源码与版本号。后续若要单独分发 CJK 字体，可拆成独立 nshm（各 ~12–18 MiB 压缩，也单列发布），尚未纳入本版本。

## 发布步骤（每次发版）

1. 更新 `CHANGELOG.md`：把 `## [Unreleased]` 下的条目移到新的 `## [x.y.z] - YYYY-MM-DD`，并同步 `packages/tone/nsh.json` 的 `version`（以及 `packages/tone/README.md` 中写死的版本号）。
2. `node --test tests/release.test.ts`（清单/CHANGELOG/tag 不变量）与 `node scripts/release.mjs check`（此时 tag 尚未创建会报缺 tag，属预期）；跑 `node scripts/progress.mjs --check --strict` 确认全绿。
3. 提交 `packages/tone` 的改动（`tag` 要求包目录干净）。
4. `node scripts/release.mjs tag --dry-run` 看 split 提交与 tag 将指向何处；确认后 `node scripts/release.mjs tag`：`git subtree split --prefix=packages/tone HEAD` 得到只含包内容的提交 → 强制更新本地分支 `release/nsh-tonenote` 指向它 → 创建附注 tag `v<version>`（`git tag -a`）。**只建本地 ref，不 push**。
5. `node scripts/release.mjs check` 通过（tag 类型是 `tag`、`v<version>:nsh.json` 与清单一致、分支与 tag 指向同一提交）。
6. 推送发布分支与 tag：`git push origin refs/heads/release/nsh-tonenote:refs/heads/release/nsh-tonenote --tags`。nsh 从 GitHub 安装时读仓库根（这里的 `release/nsh-tonenote` 分支）的 `nsh.json`，该分支的根就是包本身。
7. crates.io：推送 tag 后 `.github/workflows/release.yml`（Release workflow）验证 `v<version>` 的 `nsh.json` 与 `packages/tone` 树一致、`node scripts/release.mjs stage`、用 `crates.io` environment 的 `CARGO_REGISTRY_TOKEN` 执行 `cargo publish --allow-dirty`，再查 crates.io API 确认版本已上线；也可手动触发（`gh workflow run release.yml -f tag=v<version>`）或本地执行 `node scripts/release.mjs stage && (cd dist/nsh-tone-crate && cargo publish)`。
8. 若仓库迁移到别的 owner / 仓库名，更新安装命令与 URL（`docs/packaging.md`、`docs-site` 指南页、`skills/nsh-tone/SKILL*.md`、`docs-site/src/lib/site.mjs`、`scripts/build-skill.mjs`）。

`release/nsh-tonenote` 分支是生成物（由 `git subtree split` 得到），不要直接在其上提交；每次发版由 `tag` 重新生成。

## `scripts/release.mjs`

零依赖，Node 18+：

| 命令 | 作用 |
|---|---|
| `check` | 校验 `nsh.json`（name/semver/`nsh`/exports 全部指向存在文件/含 CJK 子路径及源文件）、`CHANGELOG.md`（`[Unreleased]` 开头、已发布版本 semver + 日期、最新已发布版本 == 清单版本）、`docs/release.md` 存在、本地附注 tag `v<version>` 存在且其 `nsh.json` 版本一致、`release/nsh-tonenote` 分支与 tag 同一提交 |
| `stage [--out DIR] [--no-package]` | 在 `DIR`（默认 `dist/nsh-tone-crate/`，`.gitignore` 已忽略）生成 crates.io 存根 crate；默认再跑 `cargo package` 并检查 `.crate` ≤ 10 MiB（无 cargo 时跳过） |
| `tag [--dry-run]` | 校验源、要求 `packages/tone` 无未提交改动、`git subtree split`、校验 split 提交的 `nsh.json`、更新 `release/nsh-tonenote`、创建附注 tag `v<version>`；不推送 |
| `--version` / `help` | 自身版本 `0.1.0` / 帮助 |

导出的函数 `checkSource()` / `checkTag()` / `stagePackage()` / `packageCrate()` / `parseChangelog()` 供 `tests/release.test.ts` 直接调用。

## 验证

- `tests/release.test.ts`（见测试文件）覆盖：清单与 CHANGELOG 一致性（`parseChangelog`、`checkSource()` 无问题）、本地 tag `v0.1.2` 为附注 tag 且 `v0.1.2:nsh.json` 与 `packages/tone/nsh.json` 相同、`release/nsh-tonenote` 与 tag 同一提交、`release.mjs --version/help/unknown`、`stage --out <tmp>` 的存根内容（无 3 个 CJK export 与 6 个 CJK 文件、其余 export 文件齐全、Cargo.toml 字段、空 `src/lib.rs` 无 `native_module`）、`cargo package`（本机有 cargo 时）产出的 `.crate` ≤ 10 MiB 且解包后 nsh.json/Cargo.toml 名称版本一致、`tag --dry-run` 输出、篡改 `dist` 场景等。
- 手工实测：完整包 `cargo package` 44.1 MiB（超限）；存根 crate 1.78 MiB（415 文件）；`git subtree split` 之后以本地裸仓 + `nsh add file://…` 安装 `v0.1.2` 成功（解析为 `nsh-tone 0.1.1`，导出全部 12 个子路径），在临时应用里 `nsh check` + `nsh test` 通过；把存根 crate 解包目录 `nsh add --path` 进临时应用同样 `nsh check` + `nsh test` 通过（仅 9 个子路径，无 CJK 字体导出）。
- **装成 nshm 后才发现的问题（已修，`4776828`）**：`src/genui/channels/email.ts` 原来从 `../../../../../theme/schema/palettes.ts` 取邮件调色板——相对 import 越出 `packages/tone/` 包目录。在 monorepo 里 `nsh check` 正常（路径正好解析回仓库 `theme/schema`），但 nshm 装到 `~/.nsh/nshms` 后包外文件不存在，`nsh check` 报 TS2307 `Cannot find module '../../../../../theme/schema/palettes.ts'`。修法：`scripts/build-theme.ts` 新增第 10 个生成文件 `packages/tone/src/generated/email-palettes.ts`（从 `theme/schema/palettes.ts` 取 sand 画布 light/dark、`TONE_DEFAULT_ACCENT_SCHEMA` light/dark、`TONE_STATUS_SCHEMA`，并生成自带的类型声明，无 import），`email.ts` 改为 `import ... from "../../generated/email-palettes.ts"`。`release.mjs check` 与 `tests/release.test.ts` 现在守卫「包内无越界相对 import」。
- `node scripts/tone.mjs audit` 对新增脚本 0 违规。

## 证据

- `CHANGELOG.md`、`scripts/release.mjs`、`docs/release.md`
- 附注 tag `v0.1.0`、`v0.1.1`、`v0.1.2`、`v0.1.3`、`v0.1.4` 与分支 `release/nsh-tonenote`（`git tag -l` / `git show v0.1.3:nsh.json`；已推送到 GitHub；`v0.1.0` 保留指向首个发布提交 d6f33fb）
- `tests/release.test.ts`、`docs/registry/workstreams.tsv`（W-16 行）、`docs/decisions.md`（D-184、D-187）
- `.github/workflows/release.yml`、GitHub Actions run 52313630181（Release workflow：`published: v0.1.3 -> https://crates.io/crates/nsh-tone/0.1.3`）、crates.io `nsh-tone` `0.1.3`（`.crate` sha256 `426c8ddf…`，1,868,894 B）
