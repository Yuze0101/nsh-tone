# W-08 fork 补效果清单与初版补丁

- 日期：2026-12-24
- Fork：`vendor/nsh`，分支 `nsh-tone`，上游基 `855df3a`，补丁提交 `5b5c995`
- 依据：`docs/spikes/gaps.md`（W-02 缺口结论）、D-013（极致还原，fork 补效果）、D-015

## 初版已落地：`cornerExponent`（G² superellipse 指数）

Tone 的矩形圆角用 CSS `corner-shape: superellipse(1.75)`（D-013 提及的 G² 指数），
胶囊 `superellipse(1.06)`，圆角档位预设 1.5/1.9/2。NSH native 的 continuous
corner 固定 Figma 0.6 平滑（与 Tone 自身 `squircle.ts` 的 0.6 同算法）；NSH web
固定 `corner-shape: superellipse(1.7)` 与 1.528 半径伸展，无法表达 Tone 的精确指数。

**补丁（`vendor/nsh@5b5c995`）**

| 位置 | 改动 |
|---|---|
| `crates/nsh-core/src/style.rs` | `ViewStyle.corner_exponent: Option<f32>`；style key `cornerExponent`（number，解析/夹在 0.5–4.0，`null` 清除）；Rust 测试 `corner_exponent_parses_clamps_and_applies`（样式串 Number/Null/拒绝非数、`apply_value(Number)`、`StyleKey::parse`） |
| `crates/nsh-core/src/element/style.rs` | `Styled::corner_exponent(impl IntoReactive<f32>)` 链式方法（Rust 组件可用，值 clamp 0.5–4.0） |
| `crates/nsh-platform-web/src/encode.rs` | `ViewStyle` 挂载项：continuous 时在 4 个角半径后追加第 5 个数值（exponent，0 = 默认 1.7） |
| `crates/nsh-platform-web/web/nsh.js` | `op_s` 解析第 5 个角值存 `_cornerExponent`；`placeCorners` 用 `superellipse(${exponent || 1.7})` 生成 `corner-shape` 类 |

用法（TSX，待用 fork CLI 构建的应用类型检查后生效）：

```tsx
<View style={{ borderRadius: 16, borderCurve: "continuous", cornerExponent: 1.75 }} />
// 胶囊：rounded-full + cornerExponent: 1.06（半径=半高时 web 走 pill 回退）
```

语义边界：
- **Web（Chromium 支持 `corner-shape`）**：精确按 `cornerExponent` 绘制 Tone G² 指数；非法/缺省回落 1.7；半径不满足伸展条件时仍是 pill/圆角回退。
- **Native（iOS/macOS/Android/Windows/Linux/GPUI/TUI）**：`cornerExponent` 暂不改变绘制，保持 continuous 0.6 平滑（已覆盖 Tone 默认 G² 矩形；精确 native 指数见 backlog）。
- 当前仓库测试仍用系统 `nsh 0.11.0` CLI，其类型声明不含 `cornerExponent`；looks 暂不写入该属性，待改用 fork CLI 生成 `.nsh/types` 后为按钮/卡片/胶囊接入 1.75 / 1.06。已在假设记录。

**验证（2026-12-24）**
- `cargo test -p nsh-core --lib corner_exponent` → 1 passed
- `cargo test -p nsh-core --lib style::` → 93 passed（补丁前基线同样 93 passed）
- `cargo check -p nsh-platform-web --lib` → Finished dev profile
- `node --check vendor/nsh/crates/nsh-platform-web/web/nsh.js` → OK

## Backlog（P0 其余按组件按需，未阻塞）

| 优先级 | 项 | 现状 | 计划 |
|---|---|---|---|
| P1 | 精确 superellipse 指数 native 原生渲染 | native 固定 0.6 平滑；`cornerExponent` 仅 web 生效 | 如需 native 1.06/1.9/2 像素级还原：改 `shape::rounded_rect` 为 exponent 曲线并让各平台读 `CornerRadii.corner_exponent`（iOS/macOS layer/GPU 需自定义 mask 或 `CALayerCornerCurve` 之外路径） |
| P1 | TSX nshm 资产导入（`import "../fonts/x.woff2"`） | 绑定器 `ship()` 拒绝 app 目录外资产；W-07 以 base64 + `registerFont` 绕过（+58MB、~1s 注册） | fork bundler：允许 nshm 资产命名空间打包；随后移除 base64 模块 |
| P1 | `Listbox` 公开导出 | `listbox.rs` 为私有状态机，供 Select/Combobox 使用 | 抽公共组件 API，补 TSX 声明与文档；P0 暂用 Select/Combobox/Command |
| P2 | GPUI `backgroundClip:"text"` 渐变文字 | GPUI 取首色 | GPUI 文本绘制支持按字形位置插值填充（或 Canvas 文本层） |
| P2 | Windows 渐变文字只绘制顶层渐变 | 顶层 | Windows DirectWrite 文本布局多渐变层合成 |
| P2 | GPUI/无 `backdropFilter` 平台渐进模糊 | Linux/GPUI 不画 backdrop；GPUI 无 maskImage | 官方配方 + 实色/渐变兜底（looks 已提供 `glassSurfaceStyle` 降级接口）；如需真模糊走 GPUI shader/离屏 |
| P3 | `AlertDialog` 原生外观品牌化 | 原生外观 | 已用 `Dialog role="alertdialog"` 方案，不进 fork |
| P3 | TUI Cell 主题降级 | 平台已有 braille/cell 降级 | 随 P5 巡检打磨 |

> 说明：D-015 判定 IME、渐变文字（iOS/macOS/Android/Linux/Windows/web）、渐进模糊（有 backdrop 平台）、`setTheme` 已由 NSH 覆盖，无需 fork；上述 backlog 仅列真正缺口。P0 组件实现只用已覆盖能力 + `cornerExponent`（构建后）。
