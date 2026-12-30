# NSH Tone

[English](README.md) · [在线文档](https://yuze0101.github.io/nsh-tone/) · [组件总览](https://yuze0101.github.io/nsh-tone/components) · [Playground](https://yuze0101.github.io/nsh-tone/playground) · [更新日志](CHANGELOG.md)

**Tone UI v1.3 设计体系的 Native Shell（NSH）原生重建**：一套主题管线、响应式 look 对象与 `nsh/base` 原语，组成可在 iOS、Android、macOS、Windows、Linux、Web、GPUI、TUI 上运行的组件库（TSX nshm `nsh-tone`，MIT）。

![文档站首页](docs/screenshots/docs-site/home.png)

| 组件页（浅色） | 组件页（深色） | 玻璃 / 胶囊 |
|---|---|---|
| ![Button 浅色](docs/screenshots/button/light.png) | ![Button 深色](docs/screenshots/button/dark.png) | ![Glass 浅色](docs/screenshots/glass/light.png) |

## 特性

- **171 条已交付条目**：116 个原子组件（core / form / overlay / navigation / data / AI blocks）+ 55 个模式和复杂件（13 图表 + 虚拟数据网格、16 个 fluid / mobile 件、16 个 AI 件、12 个 P3 交付件等），每条都有 TSX 实现、NSH 测试、gallery 演示、明暗双截图、中英双语文档与审计结果。
- **Tone 主题管线**：362 个 Tone token（149 颜色、97 布局、37 排版、34 动效、26 玻璃、19 高度）从 `theme/schema/` 生成 `theme/tone.theme.json`（shadcn `cssVars`，浅/深色）与 `theme/tailwind.json`，并附 WCAG/APCA 对比度报告（52/52 通过）。
- **主题运行时**：`ToneThemeController`（4 画布 × 6 强调色预设 + 任意 `#rrggbb` 的 OKLCH 派生、密度 / 字号 / 圆角 / 字重 / 动效轴）、`ToneApp` 根表面、`ToneThemeScope` 子树级覆盖、`applyToneTheme()`、finishes（阴影 / 玻璃 / 焦点环）与动效常量。
- **Look 层**：158 个 look 模块，所有颜色来自主题 token 或 finishes（禁止颜色字面量由 `tests/look-guard.test.ts` 守卫），支持指针 / 触控尺寸、减弱动效与实底优先的玻璃降级（无背景滤镜平台回退为纸面）。
- **图标与字体**：`ToneIcon` + 24 个具名图标组件，基于 72 个 Lucide 图标子集（ISC）与 42 个 native key 映射；拉丁三套（Instrument Sans / Inter Variable / IBM Plex Mono，OFL）默认随库加载，CJK 四套（MiSans / HarmonyOS Sans / OPPO Sans / 系统）按子路径 feature 选用。
- **GenUI（`nsh-tone/genui`）**：从 json-render 移植的引擎——spec / 流式解析 / 校验 / 事件总线、59 组件 Tone catalog 与 8 个动作、NSH 渲染器与注册表、8 个渠道编译器（Feishu / DingTalk / WeCom / Slack / Discord / Teams / Telegram / Email）、A2UI 1.0、AG-UI SSE 与 OpenUI 兼容桥。
- **Behaviors（`nsh-tone/behaviors`）**：4 个 `nsh/base` 未覆盖的无头行为工具（approval gate、grid focus、reorder、focus recovery）。
- **生态工具**：离线审计 CLI `scripts/tone.mjs`（24 条静态规则 TONE-001..024、原则 / token / API / 配方 / scaffold 查询）、`nsh-tone` AI skill（`skills/nsh-tone/`，自包含 CLI 与双语 references）、Astro 双语文档站（每页 `.md` 孪生、`llms.txt` / `llms-full.txt`、浏览器内编译运行的 Playground）、验收画廊 `gallery/`、发布工具 `scripts/release.mjs`（版本不变量、crates.io 存根 crate、Git tag）。

## 快速开始

在仓库内创建并配置一个新应用（自动生成 `nsh.json` 的 `theme` / `tailwind` 与依赖）：

```sh
git clone https://github.com/Yuze0101/nsh-tone
cd nsh-tone
node scripts/tone.mjs init my-app --name "My App"
cd my-app && nsh run
```

`App.tsx` 使用 Tone 组件：

```tsx
import { mount, Text, View } from "nsh";
import { ToneApp, ToneButton, ToneCard } from "nsh-tone";

function App() {
  return (
    <ToneApp>
      <View style={{ flex: 1, padding: 24, gap: 16 }}>
        <Text style={{ fontSize: 20, fontWeight: 600 }}>Overview</Text>
        <ToneCard title="Active projects" description="This week">
          <ToneButton label="Save changes" onPress={() => {}} />
        </ToneCard>
      </View>
    </ToneApp>
  );
}

mount(App);
```

## 安装到已有应用

需要一个 NSH `>= 0.11` 的应用。可从 crates.io（存根 crate，不含 CJK 三个字体子路径）或 GitHub tag（完整包）安装 `nsh-tone`：

```sh
nsh add nsh-tone@^0.1.4          # crates.io（拉丁字体、全部组件 / GenUI；无内置 CJK 字体）
nsh add github:Yuze0101/nsh-tone@^0.1.4   # GitHub tag：含 CJK 字体子路径的完整包
```

（或在仓库内用本地路径：`nsh add --path packages/tone`。）

然后让应用的 `nsh.json` 指向 Tone 主题：把 `packages/tone/theme/tone.theme.json` 复制为应用内的 `theme.json` 并设置 `"theme": "theme.json"`，再把 `packages/tone/theme/tailwind.json` 合并进 `"tailwind"`。`ToneApp` 与 look 层读取 `tone-*` token 和生成的 Tailwind 扩展；`ToneThemeController`（或 `applyToneTheme()`）进一步在运行时通过 NSH `setTheme` 组合并应用完整主题。`nsh.json` 示例：

```json
{
  "theme": "theme.json",
  "dependencies": { "nsh-tone": { "github": "Yuze0101/nsh-tone", "version": "^0.1.4" } }
}
```

在仓库内，`node scripts/tone.mjs init my-app` 会为新建或已有应用写好以上配置。

`nsh-tone` 的导出子路径：

| 导出 | 内容 |
|---|---|
| `nsh-tone` | 主题运行时（`ToneThemeController`、`ToneApp`、`ToneThemeScope`、`applyToneTheme`）、finishes / motion、looks、图标、字体元数据与全部 UI 组件 |
| `nsh-tone/icons` | `ToneIcon`、24 个具名 `ToneIcon*`、Lucide 子集与 native key 映射 |
| `nsh-tone/genui` | GenUI 引擎（core runtime、Tone catalog、NSH 渲染器、渠道编译器、A2UI / AG-UI / OpenUI 适配器） |
| `nsh-tone/behaviors` | `createApprovalGate`、`createGridFocus`、`createReorder`、`createFocusRecovery` |
| `nsh-tone/fonts` | `toneFontFamily`、`TONE_FONT_STACKS`、`TONE_CJK_FONT_PRESETS` |
| `nsh-tone/fonts/{latin,misans,harmony,oppo,system}` | 拉丁（默认加载）与 CJK 字体 feature 子路径 |
| `nsh-tone/charts` | 图表基础（曲线、比例尺、路径、颜色、格式化、同步状态）与图表组件 |
| `nsh-tone/blocks` | 预留空模块（整页 Blocks 已裁剪，保留稳定子路径） |

其他：

- **CJK 字体**按需导入：`import "nsh-tone/fonts/misans"`（或 `harmony`、`oppo`、`system`）；只有被导入的 feature 才会打进应用。
- **主题轴**全局切换用 `ToneThemeController`（`setCanvas` / `setAccent` / `setDensity` / `setFontSize` / `setRadius` / `setFontWeight` / `setMotion` / `reset` / `set({...})`），局部子树覆盖用 `<ToneThemeScope density fontSize radius fontWeight motion>`；深浅色跟随 NSH 的 `setColorScheme("light" | "dark")` 或系统。
- **平台**：八端同一份 TSX；web 用 NSH 默认连续圆角 `superellipse(1.7)`，native 为连续 0.6 平滑；无背景滤镜的平台（Linux / GPUI / TUI）玻璃表面自动回退为实底纸面（详见 [docs/platforms.md](docs/platforms.md)）。
- **`vendor/nsh/`** 是固定到上游 `longbridge/nsh` 提交 `0fbf258` 的 submodule（Apache-2.0），当前无本地补丁；文档站运行时由它的 `nsh-platform-web` 构建。

## 文档站（GitHub Pages）

在线文档：<https://yuze0101.github.io/nsh-tone/>（中 / 英双语，354 页）

- 组件页：`/components/<id>`（中文 `/zh/components/<id>`），含实时 demo（NSH web player iframe）、源码、Props 表、无障碍说明与 look 导出。
- 每个页面都有 Markdown 孪生（`<url>.md`）；AI 索引：`/llms.txt`、`/zh/llms.txt`、`/llms-full.txt`。
- **Playground**：`/playground` 在浏览器内编译并运行 TSX（`nsh-playground.wasm`），可导入 `nsh` / `nsh/base` / `nsh-tone`。
- **Tokens**：`/tokens` 展示 362 个主题 token；**指南** `/guide`；**GenUI** `/genui`。

文档站由 `.github/workflows/pages.yml` 在 `main` 上自动构建并部署到 GitHub Pages：它从 `vendor/nsh` 构建 web 运行时（browser + compiler 两个 wasm）、用 `scripts/build-demos.mjs` 生成 171 个 demo 模块到 `docs-site/public/play/`，再 `bun run build`（`PUBLIC_SITE_BASE` 取自 Pages 的 `base_path`）。本地构建方式见 [docs/docs-site.md](docs/docs-site.md)。

## 仓库结构

```text
packages/tone/    单 TSX nshm：主题运行时、finishes、158 个 look、图标、字体、UI 组件、GenUI、behaviors、theme/
theme/            Tone token schema（MIT，随附 theme/LICENSE-tone）、图标 SVG 与生成管线
gallery/          验收画廊应用（171 条演示、主题工具条、明暗截图）
tests/            Node 守卫测试与 NSH 测试应用（components、theme/runtime/looks/icons/fonts/package/platform）
docs-site/        Astro 双语文档站（354 页、web player、Playground）
skills/nsh-tone/  AI skill：SKILL.md / SKILL.zh.md、references、离线 tone.mjs CLI
scripts/          主题 / 图标 / 字体 / 文档 / skill / 发布 / 审计 / 截图等生成与工具脚本
docs/             决策记录、注册表 TSV、各交付说明、截图证据
vendor/nsh/       上游 longbridge/nsh 的 submodule（0fbf258，Apache-2.0）
```

## 开发与验证

需要 NSH `0.11.x`、Node 18+（建议 22+）与 `bun`（仅文档站）。

```sh
node scripts/progress.mjs --check --strict     # DoD 门禁（188/222 done；33 条 blocked 为用户裁剪项）
node scripts/run-tests.ts                      # Node 守卫 + 全部 NSH 测试应用
node scripts/tone.mjs audit                    # 24 条静态规则
node scripts/build-theme.ts --check            # 生成物不过期
node scripts/build-skill.mjs --check
node scripts/gen-docs.mjs --check
node scripts/release.mjs check                 # 版本 / CHANGELOG / tag 不变量
cd docs-site && bun install && bun run build && bun test tests
```

设计原则（11 条）、组件 API、token 与配方数据也可离线查询：`node skills/nsh-tone/scripts/tone.mjs start`。

## 状态与已知限制

- 进度：P0–P2 与 P4 全部完成（188/222；33 条 blocked 均为用户裁剪 / 推迟项）；仅余 P5 `W-18` 打磨（逐组件截图对照、性能 trace、a11y 实测），当前未打磨。
- 当前已发布 tag：`v0.1.0`、`v0.1.1`、`v0.1.2`、`v0.1.3`、`v0.1.4`（`release/nsh-tonenote` 分支的根即 nshm 本身）；`v0.1.4` 为最新版本，包含可选择代码块、只读 diff、输入框键盘导航与近期线程/主题打磨。
- crates.io 存根 crate 已发布为 [`nsh-tone` 0.1.3](https://crates.io/crates/nsh-tone/0.1.3)（`nsh add nsh-tone@^0.1.4` 或 `nsh add nsh-tone`）；受 crates.io 单个 `.crate` 10 MiB 上限限制，它省略 CJK 三个字体子路径（`nsh-tone/fonts/{misans,harmony,oppo}`），需要内置 CJK 字体时请从 GitHub tag 或本地路径安装完整包。
- 平台验收在本机覆盖 headless / web / Linux GTK / GPUI / TUI；macOS / Windows / iOS / Catalyst / Android 需要各自的宿主或 SDK，未在本机实测（见 [docs/platforms.md](docs/platforms.md)）。
- 精确库名 / 包名此前为占位（P-001）；本仓库以 `nsh-tone` 发布，若后续改名将同步清单、导出与文档。

## 许可与致谢

项目主体以 [MIT](LICENSE) 许可发布（`Copyright (c) 2026 Yuze0101`）。

- **Tone UI v1.3 / ToneNote**（[realchendahuang/tonenote](https://github.com/realchendahuang/tonenote)，MIT）：设计体系、token schema、组件配方与 GenUI 引擎的来源；`theme/schema/` 随附 `theme/LICENSE-tone`。
- **Native Shell（NSH）**（[longbridge/nsh](https://github.com/longbridge/nsh)，Apache-2.0）：本库运行的原生 UI 框架；`vendor/nsh/` 为其固定版本的 submodule。
- **Lucide**（ISC）：图标子集，许可见 `theme/icons/lucide/LICENSE`。
- **字体**：拉丁三套为 SIL OFL 1.1（Instrument Sans、Inter、IBM Plex Mono）；CJK 三套为各自厂商的免费商用许可（MiSans、HarmonyOS Sans、OPPO Sans）；许可文本与 manifest 见 `packages/tone/fonts/licenses/` 与 `packages/tone/fonts/manifest.json`。
