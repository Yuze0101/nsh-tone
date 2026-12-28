# 打包与 init 脚手架（W-11）

`packages/tone/` 是单 TSX nshm 包（`nsh-tone`，版本 `0.1.3`，`nsh: ">=0.11"`），通过 `nsh.json` 的 `exports` 拆分子路径；`node scripts/tone.mjs init [DIR]` 为应用写 `nsh.json` 的 `theme` / `tailwind` 与依赖。

## nshm 清单与子路径

`packages/tone/nsh.json`：

| 导出 specifier | 入口 | 内容 |
|---|---|---|
| `nsh-tone` | `src/index.tsx` | 主题运行时（`ToneThemeController`、`ToneApp`、`ToneThemeScope`）、finishes/motion、looks、图标、字体元数据与全部 UI 组件 |
| `nsh-tone/icons` | `src/icons.tsx` | `ToneIcon`、24 个 `ToneIcon*` 具名组件、`LUCIDE_ICON_NAMES`、`TONE_ICON_SIZES`、native key 映射 |
| `nsh-tone/blocks` | `src/blocks/index.ts` | 预留空模块（`export {}`，仅稳定子路径）：10 个整页 Blocks 已按用户决定裁剪（D-174），不再从这里导出 |
| `nsh-tone/charts` | `src/charts/index.ts` | 预留：13 个图表于 P2 从这里导出（当前 `export {}`） |
| `nsh-tone/genui` | `src/genui/index.ts` | GenUI/json-render 移植（W-14 已完成）：导出纯 TS 核心运行时（spec/stream/validation/functions/runtime/events）、零 Zod Tone catalog（59 组件/8 动作、校验、prompt、JSON Schema/A2UI 导出、extend）、NSH 渲染器/组件注册表（`toneRegistry` 59 组件 = 核心 26 + 扩展 33 映射）、8 渠道编译器（Feishu/DingTalk/WeCom/Slack/Discord/Teams/Telegram/Email + Anti-LCD 交互引擎）、A2UI 1.0 双向适配器、AG-UI SSE 适配器与 OpenUI 兼容桥（Library Adapter + Compat Bridge） |
| `nsh-tone/behaviors` | `src/behaviors/index.ts` | W-15 保留的 SDK 无头行为（纯 TS / 零 DOM）：`createApprovalGate`、`createGridFocus`、`createReorder`、`createFocusRecovery`（其余 10 个行为由 `nsh/base`/`nsh/core` 原生覆盖；见 `docs/sdk-behaviors.md`） |
| `nsh-tone/fonts` | `src/fonts/index.ts` | 字体家族栈、`toneFontFamily`、CJK preset 元数据 |
| `nsh-tone/fonts/{latin,misans,harmony,oppo,system}` | `src/fonts/*.ts` | 字体 feature：latin 主入口默认加载；CJK 按需子路径导入（D-020） |

- 预留子路径是**诚实的空模块**（注释说明归属阶段 + `export {}`），不提前发明 API；测试断言它们当前不导出符号（`tests/package.test.ts`）。
- 所有 `exports` 键必须以 `nsh-tone` 开头（NSH 规则：导出 specifier 是包名本身或以其开头），入口必须在包内且文件存在。
- `nsh.lock` 记录解析到的 `0.1.3` 与完整 exports 表；各测试应用在首次 `nsh check/test` 后更新锁文件。

## init 脚手架

`node scripts/tone.mjs init [DIR] [options]`（即 NSH Tone 版的 `nsh-tone init`；W-10 的 `tone.mjs` 子命令）：

1. 若 `DIR` 没有 `nsh.json`：运行 `nsh init DIR --template ts [--name NAME]` 生成标准 TSX 应用（`App.tsx`、`App.test.tsx`、`tsconfig.json`、`.gitignore`、`nsh.json`）。已有 `nsh.json` 的应用不会被重新脚手架。
2. **theme**：把 `theme` 写为从应用目录指向 `packages/tone/theme/tone.theme.json` 的相对路径（POSIX 分隔符）。已有且指向其他文件的 `theme` 默认保留并给出 warning；`--force` 替换。
3. **tailwind**：把 `packages/tone/theme/tailwind.json` 的生成扩展深度合并进 `nsh.json` 的 `tailwind`。默认应用已有值优先（只补缺失键）；`--force` 时库值覆盖冲突键。`colors` 等应用自有键始终保留。
4. **dependency**：若 `dependencies` 没有 `nsh-tone`，写入 `{ "path": "<到 packages/tone 的相对路径>" }`；已有则保留（`--force` 改为指定路径）。`--no-dependency` 完全跳过依赖写入。
5. 输出变更摘要（`--json` 可机器读取）；重复运行幂等（`changed: false`）。

| 选项 | 作用 |
|---|---|
| `--name <NAME>` | 新建应用时传给 `nsh init` 的显示名（id 为 `com.example.<lowercase alnum>`） |
| `--force` | 替换已有 `theme` / `nsh-tone` 依赖；Tone tailwind 键覆盖冲突 |
| `--dependency <dir>` | 指定 `nsh-tone` 依赖的本地目录（默认仓库 `packages/tone`） |
| `--no-dependency` | 不添加/不修改 `nsh-tone` 依赖 |
| `--no-scaffold` | 仅配置已有应用；目录无 `nsh.json` 时报错退出 1 |
| `--dry-run` | 计算并报告，不写 `nsh.json` |
| `--json` | 输出 JSON 摘要（`appDir`、`changed`、`theme`、`tailwind`、`dependency`、`warnings`） |

典型用法：

```sh
node scripts/tone.mjs init my-app --name "My App"
node scripts/tone.mjs init path/to/existing-app --json
node scripts/tone.mjs init my-app --dry-run
```

`init` 之后 `nsh check` 即可使用 `nsh-tone` 的组件与样式；`gallery/nsh.json` 就是已配置结果的参照（`theme` + `tailwind` + path 依赖）。

## 发布

版本策略、Git tag（`release/nsh-tonenote` 分支根为 nshm 本身，附注 tag `v<version>`）、crates.io 存根 crate（10 MiB 上限 → 省略三个 CJK 字体子路径；0.1.3 已发布，后续由 `.github/workflows/release.yml` 发布）与 `CHANGELOG.md` 见 `docs/release.md`；`scripts/release.mjs check | stage | tag` 是配套工具，`tests/release.test.ts` 做守卫。

## 验证

- `node --test tests/package.test.ts`（4/4）：
  - 清单：版本 `0.1.3`、`nsh >=0.11`、主入口/`icons`/`blocks`/`charts`/`genui`/`behaviors`/全部 fonts 子路径存在、键前缀与路径边界；`blocks`/`charts` 预留模块确为 `export {}` 且不导出 API；`icons` 入口含 `ToneIcon`；`genui` 入口已导出 `./core/index.ts`、catalog（`catalog.ts`/`catalog-extended.ts`/`schema.ts`）、NSH 渲染器/注册表（`registry.tsx`/`registry-extended.tsx`/`renderer.tsx`）、8 渠道编译器（`channels/` 11 文件）、A2UI 适配器（`a2ui/` 3 文件）、AG-UI 适配器（`ag-ui/` 3 文件）与 OpenUI 兼容桥（`openui/` 4 文件）；`behaviors` 入口含 4 个保留行为与 6 个文件、测试与 `docs/sdk-behaviors.md` 存在，文件齐备。
  - 全新应用 init：`nsh init --template ts` 生成骨架；`theme` 相对路径解析到 `packages/tone/theme/tone.theme.json`；`tailwind` 与生成文件完全一致；`dependencies["nsh-tone"]` 指向 `packages/tone`；第二次运行字节级不变；把 `App.tsx` 换成 `scaffold page` 后 `nsh check` 通过。
  - 已有应用 init：保留 `theme`（warn）/自定义 tailwind 键/其他依赖与字段；补齐库 tailwind 并添加依赖；`--force` 替换 theme、覆盖 `fontSize.base` 为 15 且保留 `colors.brand`；`--dependency` 更新已有依赖；`--no-dependency` 不写依赖；`--dry-run` 不落盘；`--no-scaffold` 对空目录退出 1。
  - `--help` 记录 init 与全部选项。
- `tests/package-check`（NSH 应用，`nsh check` + `nsh test` 1/1）：同时 `import` 主入口、`nsh-tone/icons`、`nsh-tone/blocks`、`nsh-tone/charts`、`nsh-tone/genui`、`nsh-tone/behaviors`、`nsh-tone/fonts`，渲染 `ToneButton`/`ToneIcon` 并断言导出数量、`blocks`/`charts` 预留 0 导出、`genui` 核心、`toneCatalog`、`ToneSpecRenderer`、`toneCoreRegistry`（26）与 `toneRegistry`（59）可用（`pkg-genui` = `59,8,destructive,true,function,registry,59,ext,function-8-slack,a2ui,agui,openui`）、4 个保留行为可加载（`pkg-behaviors` = `function-function-function-function-4`）、字体 preset 与主题 token。
- `node scripts/run-tests.ts` 全量通过（含新 `package.test.ts` 与 `package-check` 应用）。
- `node scripts/tone.mjs audit` 对新增源码 0 违规。

## 证据

- `packages/tone/nsh.json`（版本 `0.1.3` + 5 个子路径 exports）
- `packages/tone/src/{icons.tsx,blocks/index.ts,charts/index.ts,genui/index.ts}`
- `scripts/tone.mjs`（`init` 子命令 + `initApp()`）
- `tests/package.test.ts`、`tests/package-check/`（App.tsx、App.test.tsx、nsh.json、nsh.lock）
- `packages/tone/README.md`、`docs/packaging.md`
