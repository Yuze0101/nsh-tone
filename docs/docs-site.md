# 文档站（W-12）— `docs-site/`

`docs-site/` 是 NSH Tone 的 Astro 静态文档站：zh/en 双语，每个组件一页（渲染 Markdown 正文 + 实时 demo + 源码 + Props / 无障碍 / Look 导出），每页有 `.md` 孪生，另有 `llms.txt` / `llms-full.txt`、组件索引、Tokens 页、Playground（浏览器内编译 TSX 并运行）与 GenUI 页。

## 目录

| 路径 | 内容 |
|---|---|
| `docs-site/astro.config.mjs` | Astro 静态输出配置（`site: https://yuze0101.github.io`、`base` 可由 `PUBLIC_SITE_BASE` 覆盖、`trailingSlash: "never"`） |
| `docs-site/package.json` / `bun.lock` | 仅依赖 `astro@7.5.3`；`bun run build` → `astro build`；`bun test tests` |
| `docs-site/src/content/api/<id>.{en,zh}.md` | 171 篇 done 条目的双语文档（frontmatter：`title` / `description` / `order` / `group`） |
| `docs-site/src/content/pages/{guide,genui}.{en,zh}.md` | 指南与 GenUI 页；`genui.zh.md` 是 GenUI 中文正文 |
| `docs-site/src/generated/catalog.ts` | **生成文件**：`scripts/gen-docs.mjs` 从 `docs/registry/components.tsv`（唯一事实源）与各文档 frontmatter 产出 |
| `docs-site/src/lib/` | `site.mjs`（站点文案 / URL）、`catalog.ts`（本地化 / 邻接）、`markdown.ts`（纯 Markdown 导出与链接改写）、`llms.ts`（索引与全文）、`theme-toggle.ts`（深浅色 + iframe 同步 + demo 高度）、`playground-client.ts`、`tokens.ts` |
| `docs-site/src/layouts/Base.astro`、`src/components/*` | `Header` / `Footer` / `Sidebar`（筛选）/ `Toc` / `ApiDoc` / `DemoPanel` / `Playground` / `TokensView` / `Home` / `IndexSection` |
| `docs-site/src/pages/` | `/`、`/components`、`/components/<id>`、`/components/<id>.md`、`/playground`、`/tokens`、`/guide(.md)`、`/genui(.md)`、`/llms.txt`、`/llms-full.txt`；`/zh/…` 为中文镜像（`zh/llms.txt`，无 zh llms-full） |
| `docs-site/player/` | 自有 web player 页面与脚本：`index.html` + `player.js`（运行 `demos/<id>.js` 或 `?playground` 编译运行 TSX；经 `postMessage` 回报 `ready` / `rendered` / `height` / `compiled` / `log`） |
| `docs-site/public/play/` | **生成、不入库**（`.gitignore`）：播放器文件、`nsh.wasm`、`nsh-playground.wasm`、`demos/*.js`、`lib/nsh-tone.js`、`assets/`、`demos.json` |
| `docs-site/tests/docs.test.ts` | `bun test`：内容 frontmatter / order 唯一 / catalog 同步 / 构建产物（页面、`.md`、llms、播放器与 demo、站内链接） |
| `scripts/gen-docs.mjs` | 目录生成器（`--check` 校验漂移）；`tests/docs-site.test.ts` 在 Node harness 中运行 `--check` |
| `scripts/build-demos.mjs` | 用 `nsh build --release` 把 `gallery/src/demos/<id>.tsx` 逐条编成 web 模块，并组装 `public/play/` |

## 构建

```sh
node scripts/gen-docs.mjs                     # TSV + frontmatter → src/generated/catalog.ts
NSH_DOCS_PLAYGROUND_WASM=…/nsh-playground.wasm \
NSH_DOCS_BROWSER_WASM=…/nsh-browser.wasm \
  node scripts/build-demos.mjs                # 171 条 demo + 播放器运行时 → public/play/
cd docs-site && bun install && bun run build  # → docs-site/dist/（354 页）
cd docs-site && bun test tests                # 11 项：内容 + 产物守卫
```

- `scripts/build-demos.mjs` 把 `gallery/src/demos` 与 `gallery/src/assets` 复制到 `docs-site/.play-build/`（`nsh build` 要求 asset 在应用目录内），每个条目生成一个入口：`<ToneApp><View padding 16><XxxDemo/></View></ToneApp>`，并额外构建 `lib/nsh-tone.js`（`export * from "nsh-tone"`）给 Playground 的 `nsh-tone` import map 用。
- 播放器运行时：wasm 由 vendor fork 构建时，`nsh.js` 与 `browser/` 必须用 fork 的 `vendor/nsh/crates/nsh-platform-web/web`（`NSH_DOCS_WEB_DIR` 可覆盖）；CLI 自带的 `nsh.js` 与 fork wasm 的 `text_cluster_boxes` FFI 签名不一致（缺 `wordSpacing` 参数），混用会让 RichEditor 光标测量抛 `RangeError` 并触发 wasm `RefCell already borrowed` panic。`nsh-syntaxes.bin`、`nsh-dev.wasm` 与 wasm：`NSH_DOCS_BROWSER_WASM`（默认 `~/.nsh/runtime/web/nsh-browser.wasm`）、`NSH_DOCS_PLAYGROUND_WASM`（带 TSX 编译器的 `nsh-playground.wasm`，本地未提供时 Playground 显示提示；可用 vendor fork 构建：`cd vendor/nsh && cargo build --profile web -p nsh-platform-web --no-default-features --features compiler --target wasm32-unknown-unknown --target-dir target/web-playground`，产物 `target/wasm32-unknown-unknown/web/nsh_platform_web.wasm`）。
- 发布：`dist/` 为纯静态站点，需服务器为 `.wasm` 提供 `application/wasm`；`PUBLIC_SITE_BASE=/sub/path/` 可挂在子路径下（前端链接均为 base 相对；`llms` / `.md` 里的绝对 URL 以 `SITE_URL` = `https://yuze0101.github.io/nsh-tone` 为准）。`dist/` 约 194 MB（含 171 个 demo 模块与 ~21 MB 的 `nsh-playground.wasm`）。GitHub Pages 线上地址 <https://yuze0101.github.io/nsh-tone/>：`.github/workflows/pages.yml` 在 `main` 上从 `vendor/nsh` submodule 构建 web 运行时（browser + compiler 两个 wasm）、运行 `scripts/build-demos.mjs`、以 `PUBLIC_SITE_BASE=${{ steps.pages.outputs.base_path }}` 构建并 `bun test tests`，再部署 `docs-site/dist`。
- 字体：demo 的根 `ToneApp` 使用系统回退字体（Latin 字体子路径不在默认导入内）；需要 Tone 拉丁字体时可在条目入口 `import "nsh-tone/fonts/latin"`。

## 组件页结构

`ApiDoc.astro` 读取 `api-en` / `api-zh` 集合（`glob` loader，id = 文件名去掉语言后缀），`getEntry` + `render` 渲染 Markdown 正文与标题（生成的 `h2` / `h3` 驱动右侧 TOC），并在页头与正文之间放 `DemoPanel`：
- 页头：面包屑（Components / 分组）、`h1`、frontmatter 描述、`ToneXxx` 导出芯片、kind·category·P 阶段、顺序号、`.md` 链接。
- `DemoPanel`：Demo / Source 切换；Demo 是 `play/index.html#<id>` 的同源 iframe，初始高度与 `demo-stage` 的最小高度都是 180px（`DEMO_MIN_HEIGHT`，`theme-toggle.ts`），内容未渲染或刚加载时也保留最小高度，避免 0 高度 iframe 不布局导致 demo 渲染不出来；加载后通过 `postMessage` 报告内容高度并设为 `max(180, min(max(640, 72vh), ceil(height)+24))`（有滚动容器且报告值极大时以 `max(640, 72vh)` 封顶），随后 `theme-toggle.ts` 推送当前主题（`dark` / `light` → `player.setDark`，同时设置播放器页底色，避免切换闪烁）；Source 是 Shiki 双主题（`github-light` / `github-dark`，由 `data-theme` 切换 `--shiki-light` / `--shiki-dark`）。
- 分页：按 catalog 顺序的上一项 / 下一项。
- 侧栏：按 `group`（core / form / feedback）分组列出 171 条，带筛选输入（匹配 id / 标题 / 导出名）。
- 正文里重复的 `# Title` 以 CSS 隐藏（页头已展示标题）。
- markdown 里的 `(/api/<id>)` 绝对链接在 `.md` 导出中改写为 `/components/<id>.md`。

## Playground

`Playground.astro` + `playground-client.ts` + `player.js?playground`：左侧 textarea（等宽，Tab 插入两空格，Ctrl/⌘+Enter 运行，700 ms 防抖自动运行，localStorage 草稿，4 个内置示例：Button / Counter / Badges / Switch & checkbox）；右侧 iframe（`play/index.html?playground`）加载 `nsh-playground.wasm` 后发送 `ready`；每次 `run` 用 `player.compile(source)` 编译（`nsh_compile`），编译错误显示 Clang 风格消息；成功则把代码包一层 `import { applyToneTheme } from "nsh-tone"; applyToneTheme();` 后用 blob `runModule(url, { imports: { "nsh-tone": "./lib/nsh-tone.js" } })` 运行。注意：`nsh_compile` 只做 TSX → JS 转换，不校验或改写模块说明符；`lib/nsh-tone.js` 由 `nsh build` 产出为扁平的 `from"nsh"` / `from"nsh/base"` 导入；`nsh-tone` 在 Playground 中可直接 `import`，内部对 `nsh` / `nsh/base` 的导入由运行时的 facade 提供（实测 nsh 0.11 的 playground 运行时可用：`ToneApp` / `ToneButton` / `cardStyle` 正常渲染）。

## 验证与证据

- `node scripts/gen-docs.mjs --check` —— catalog 与 TSV / 文档同步。
- `node --test tests/docs-site.test.ts` —— 6 项 Node 守卫（内容 frontmatter、order 唯一、无孤儿、catalog、站点结构、脚本与 ignore）。
- `cd docs-site && bun test tests` —— 11 项（含构建产物：342 个双语组件页 + 342 个 `.md` 孪生、llms 列表、索引 / tokens / guide / genui / playground、播放器与 171 个 demo、站内链接）。
- 浏览器实测（headless Chrome）：`/components/button/` 亮 / 暗切换（iframe 底色随主题 `rgb(255,255,255)` ↔ `rgb(15,15,16)`，demo 高度 156px）、`/components/data-table/` 暗色系统主题（iframe 高度 408px，封顶生效）、`/zh/components/empty-state/` 中文页、`/playground/` 编译运行 Button / Counter、错误 TSX 显示 Clang 风格错误、`/`、`/components/`（171 卡）、`/tokens/`（149 色块 + 150 尺寸行）、`/genui/`、`/guide/`、`/zh/`。
- 截图：`docs/screenshots/docs-site/{home,components,tokens,playground,component-light,component-dark,component-zh,genui}.png`（本地构建 `dist/` 实测）。

## 已知差异 / 未做

- 无 Pagefind / 全文搜索 UI（Astro 7 无 `astro-pagefind` 依赖；站内仅组件名筛选）；`bun.lock` 的 tarball URL 已从 npmmirror 还原为 `registry.npmjs.org`，本地 `bun install` 时若 registry 不可达可用镜像覆盖。
- `docs-site/src/content/api/*.en.md` / `*.zh.md` 中 140 篇的 `description` 原为未加引号的 YAML 值，含 `: ` 导致 Astro 的 YAML 解析器失败；已统一改为双引号 JSON 字符串（内容不变，仅 frontmatter 语法修复）。
- 组件文档页暂无「Edit on GitHub」链接与版本选择；`/llms-full.txt` 仅英文（`zh/llms.txt` 提供中文索引）。
- `docs-site/public/play/` 与 `dist/` 不入库，需由 `scripts/build-demos.mjs` + `bun run build` 重新生成；`scripts/run-tests.ts` 未纳入 docs-site 构建（耗时且需 bun + Astro 依赖）。
