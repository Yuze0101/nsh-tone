# 多端验收（W-17）：平台矩阵、降级规则与巡检结果

NSH Tone 的目标平台是 NSH 的全部宿主：iOS / Android / macOS / Windows / Linux / GPUI / Web / TUI。本页记录 W-17 的验收方式、逐平台实测结果、效果降级规则（库内按 `glassBackdropSupported()` 等平台判断分派）以及本机无法运行、留待各平台里程碑验证的部分。相关：`tests/platform-check/`、`scripts/platform-matrix.mjs`、`docs/screenshots/platform/`、`docs/decisions.md` D-185。

## 验收方式

- **巡检应用** `tests/platform-check/App.tsx`：一张 720×520 的单屏夹具（gpui 首屏只布局可见节点，所以全部节点都在首屏内），用 `ToneApp` 包住代表性表面与控件：
  - 平台特征：`platform.name|os|idiom|desktop|catalyst`、`glassBackdropSupported()|progressiveBlurUsesSlices()`、`colorScheme()`、`locale()`；
  - 玻璃表面：`glassSurfaceLook("floating" | "bar" | "media" | "pillActive" | "nested")`、`glassLook({ media: true }).rootStyle(false)`、`ToneGlass`、`ToneGlassPill`、`ToneFloatingBar`、`ToneProgressiveBlur`、`ToneCard`；
  - 控件：图标按钮（`ToneButton size="icon"` + `accessibilityLabel`）、带图标与文案的按钮、`ToneIcon` 画布、`ToneCheckbox`、`ToneSwitch`、`ToneSelect`；
  - 测试 `tests/platform-check/App.test.tsx` 4 条：平台特征与无背景滤镜判定、浅色表面（实底纸面 + media 磨砂/回退）、深色表面、控件语义与真实截图（图形目标 PNG、TUI 单元格 JSON）。
- **矩阵脚本** `node scripts/platform-matrix.mjs [--only <target>] [--json] [--write] [--shots]`：依次在 headless 默认夹具、`--target tui|web|linux|gpui` 上运行 `nsh test`，抓取 `PLATFORM_MATRIX*` 行，生成下表（`--write` 写回本页）；本机装不了的平台（macos / windows / ios / catalyst / android）如实列为 `not run`，绝不记为通过。`--shots` 用 `nsh test --target <t> .shots/PlatformShots.test.tsx` 写 `docs/screenshots/platform/{linux,gpui,web}.png` 与 `tui-cells.json`。
- **宿主环境**：Linux x86_64（Omarchy，Wayland 会话 + 2560×1440 显示），`nsh 0.11.0 (02c8f4f)`，运行时组件 `linux`（GTK，原生）、`web`（无头 Chrome）、`tui`、`gpui` 均已安装；`~/.nsh/runtime/gpui/nsh-gpui-host` 为上游预编译下载（2026-12-23 构建，非 fork 编译）。

## 实测结果（脚本生成）

<!-- MATRIX:START -->
由 `node scripts/platform-matrix.mjs --write` 生成（2026-12-28，nsh 0.11.0，linux-x86_64）。

| 目标 | 命令 | 结果 | 测试 | 上报平台（`name/os/idiom/desktop`） | backdrop / slices | 浅色玻璃（floating / media / bar） | 图标绘制 | 纯图标按钮无障碍名 | 复选框文本 | 下拉文本 | 截图 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| headless fixture (iOS/phone) | `nsh test` | pass | 4/4 | ios/ios/phone/false | true / true | `#ffffffff / #ffffffa8 / #ffffffff` | true | Check it | `Remember` | `Pro` | headless: none |
| TUI (terminal cells) | `nsh test --target tui` | pass | 4/4 | linux/linux/terminal/true | false / false | `#ffffffff / #ffffffff / #ffffffff` | false | Check it | `[✓] Remember` | `Pro▾` | 226297 B |
| web (desktop Chrome) | `nsh test --target web` | pass | 4/4 | web/web/desktop/true | true / true | `#ffffffff / #ffffffa8 / #ffffffff` | true | Check it | `Remember` | `Pro` | 26726 B |
| Linux (GTK window) | `nsh test --target linux` | pass | 4/4 | linux/linux/desktop/true | false / false | `#ffffffff / #ffffffff / #ffffffff` | true | Check it | `Remember` | `Pro` | 35879 B |
| GPUI (desktop window) | `nsh test --target gpui` | pass | 4/4 | linux/linux/desktop/true | false / false | `#ffffffff / #ffffffff / #ffffffff` | true | Check it | `Remember` | `Pro` | 47496 B |
| macos (not on this host) | `nsh test --target macos` | not run (needs a macOS host (nsh-macos-host is built on macOS)) | — | — | — | `—` | — | — | `—` | `—` | — |
| windows (not on this host) | `nsh test --target windows` | not run (needs a Windows host (nsh-windows-host is built on Windows)) | — | — | — | `—` | — | — | `—` | `—` | — |
| ios (not on this host) | `nsh test --target ios` | not run (iOS runtime is not published for linux-x86_64; needs a Mac with Xcode) | — | — | — | `—` | — | — | `—` | `—` | — |
| catalyst (not on this host) | `nsh test --target catalyst` | not run (Mac Catalyst needs a Mac with Xcode) | — | — | — | `—` | — | — | `—` | `—` | — |
| android (not on this host) | `nsh test --target android` | not run (needs the Android SDK (ANDROID_HOME) and a device/emulator) | — | — | — | `—` | — | — | `—` | `—` | — |
<!-- MATRIX:END -->

要点（全部为本次在本机真实跑出的结果）：

- **平台报告**：headless 默认夹具 `ios/ios/phone/desktop=false`；TUI `linux/linux/terminal/desktop=true`；web `web/web/desktop/true`；Linux GTK `linux/linux/desktop/true`；GPUI 宿主同样报告 `linux/linux/desktop/true`——**gpui 不报 `platform.name = "gpui"`**（见下方已知缺口），但 Linux 上 `os` 为 `linux`，`glassBackdropSupported()` 仍为 `false`。
- **背景滤镜**：`glassBackdropSupported()` / `progressiveBlurUsesSlices()` 在 web 与 ios 夹具为 `true`（`ToneProgressiveBlur` 渲染 4 个切片），在 TUI、Linux、GPUI 为 `false`（渲染洗色渐变回退，`pk-blur-slice-0` 不存在）。
- **表面**：`floating` / `bar` / `pillActive` / `nested` / `ToneGlass` / `ToneGlassPill` / `ToneFloatingBar` 在所有平台都是实底纸面（`#ffffffff` / 深色 `#1d1d20ff`、`#0a0a0bff`、`#222225` 等），`boxShadow` 2 层（`bar` 1 层）；`media`（`glassSurfaceLook("media")` 与 `glassLook({ media: true })`）只在有背景滤镜的平台输出磨砂底 `#ffffffa8` / 深色 `#121214a3` 与 media 阴影，在 TUI/Linux/GPUI 回退为实底 `popover`（`#ffffffff` / `#1d1d20ff`）+ `tone-border` + `shadowPopover`，无 `backdropFilter`。
- **TUI 降级**（NSH 终端后端行为）：图标尺寸（≤48pt）的画布不占格——`ToneIcon` 与纯图标按钮的图标不绘制，但纯图标按钮以无障碍名（`Check it`）出现在单元格文本中；`nsh/base` 控件采用终端形态：复选框/开关 `[✓] Remember` / `[✓] Enabled`，下拉触发器尾部 `▾`（`Pro▾`）；`app.screenshot()` 返回 `nsh-tui-cells` JSON（90×33 格）。
- **图形目标**：Linux / GPUI / web 的 `app.screenshot()` 均为真实 PNG（`docs/screenshots/platform/{linux,gpui,web}.png`），画布图标、阴影、圆角正常；GPUI 截图字体略异（GPUI 文本系统无 `.SystemUIFont` 粗体，日志有 font fallback 警告）。
- **控件语义**：四类目标上纯图标按钮保持 `role=button, label=Check it`；`ToneCheckbox`/`ToneSwitch` 保持 `role=checkbox/switch, checked="true"`；`ToneSelect` 触发器显示 `Pro`（TUI 为 `Pro▾`）。

## 降级规则（库内实现）

| 能力（Tone 效果） | 有背景滤镜平台（iOS/Android/macOS/Windows/web） | 无背景滤镜平台（Linux/GPUI/TUI） | 实现 |
|---|---|---|---|
| `glassSurfaceLook("floating")`（浮层、浮条、气泡、菜单、卡片等） | 实底 `popover` 纸面 + 1pt `tone-border`（深色 `tone-border-strong`）+ `shadowPopover` | 相同（本身不透明） | `packages/tone/src/looks/surface.ts`（W-17 修正：按 Tone `.tone-glass-floating` 实底配方，原来误用半透明 `tone-glass-floating-bg` + 模糊） |
| `glassSurfaceLook("bar")` / `"pillActive"` / `"nested"` | 实底 `tone-bg` + `tone-rail` + `barShadow`；`pillActive` 实底 `surface`/`elevated` + `tone-border`/`tone-border-strong` + `shadowXs`；`nested` 实底 + `nested.shadow` | 相同 | `surface.ts` |
| `glassSurfaceLook("media")` / `glassLook({ media: true }).rootStyle()` | 磨砂 `tone-glass-media-bg` + `tone-glass-media-border` + media 阴影 + `backdropFilter: blur(16pt) saturate(145%)`（clarity 预设 12/22/26pt） | 回退实底 `popover` + `tone-border` + `shadowPopover`，无 `backdropFilter` | `surface.ts`（W-17）；`looks/glass.ts`（已有回退） |
| `ToneGlass` / `ToneGlassPill`（`media` 选项） | 同 `glassLook` | `glassLook` 的 `backdropSupported=false` 回退 | `looks/glass.ts` |
| `ToneLightbox` 常暗浮层控件（计数、关闭、翻页、工具栏） | 深色实底 `popover` `#1d1d20` + 1pt `tone-border-strong` + 深色 `shadowPopover` | 相同 | `looks/lightbox.ts` `darkGlass()`（W-17 修正为实底；原为半透明 + 模糊） |
| `ToneArcSlider` 拖动滑块镜头 | 78% 半透明 `surface`/`elevated` + 2pt 背景模糊 + `shadowSm` | 实底 `tone-control-thumb` 镜头 + 拖动边框 + `shadowSm`，无 `backdropFilter`（Tone `[data-tone-surface="solid"]` 规则） | `looks/arc-slider.ts`（W-17） |
| `ToneProgressiveBlur` 纵向边缘 | 4 层背景模糊切片 + 遮罩 | 洗色渐变回退（无切片子节点） | `looks/progressive-blur.ts`（已有） |
| `ToneScrollHeader` / `ToneMobileHeader` / `ToneBottomTabBar` 边缘羽化 | 模糊切片 | 渐变回退 | 各 look（已有） |
| 圆角 superellipse 指数 | web（Chromium `corner-shape`）用 NSH 默认 `superellipse(1.7)`；native 为 continuous 0.6 平滑；不支持自定义指数 | TUI 无圆角绘制（单元格框线） | `docs/decisions.md` D-021（W-08 已撤回，2026-12-28） |
| 渐变文字 `backgroundClip: "text"` | 全平台支持 | GPUI 取首色 | NSH 文档 `vendor/nsh/website/docs/styling.md` |
| `maskImage`（`ToneMeter` 分段遮罩、`ToneWheelPicker` 滚轮遮罩） | 支持 | **GPUI 不绘制 `maskImage`**：遮罩被忽略（分段轨道/滚轮窗口显示为完整遮挡），TUI 仅按字符渲染 | NSH 文档 `gpui.md`「Differences」；本页已知差异，未在库内补回退 |

## 平台差异与已知缺口（未在库内修复，如实记录）

1. **gpui 不报告 `platform.name = "gpui"`**：上游 `nsh-platform-gpui/src/app.rs` 的 `initial_environment()` 未设 `Environment.platform`，`platform_name()` 回落到 OS 名（Linux 上实测 `linux`）。`glass.ts` 的 `platform.name === "gpui"` 判断因此永不命中：
   - Linux 上的 GPUI 宿主因 `os === "linux"` 仍正确降级（本机实测 `backdrop=false`）；
   - **macOS / Windows 上的 GPUI 宿主**（未在本机验证）会报告 `os=macos|windows`，`glassBackdropSupported()` 将误判为 `true`。修复属 fork 范围：在 gpui host 的 `initial_environment()` 设 `platform: Some("gpui")` 并同步上游；本机 gpui 运行时为下载的预编译二进制（非 fork 构建），本次未重建，已记入 `docs/decisions.md` D-021 backlog。
2. **GPUI 不绘制** `filter: blur()`、`backdropFilter`、`mixBlendMode`、`maskImage`，`borderCurve: "continuous"` 画圆角，阴影穿过半透明填充，渐变只画一个颜色，画布文字近似（`vendor/nsh/website/docs/gpui.md`）。库内玻璃表面在无背景滤镜平台已是实底纸面，不依赖这些效果。
3. **TUI**：图标尺寸画布不占格（`ToneIcon` 不绘制，纯图标按钮改显无障碍名）；`nsh/base` 控件用终端形态；测试 `app.viewStyle` 报告的边框色在终端宿主上为 `undefined`（终端不画 1pt 边框，矩阵断言已按 `idiom === "terminal"` 分支）；背景色仍按 token 报告。
4. **Web 宿主 locale**：无头 Chrome 下 `locale()` 跟随浏览器/系统（本机为 `zh-CN`；`tests/genui-check/Extended.test.tsx:114` 在 `--target web` 下因中文文案 `高风险` 不匹配英文断言），不是 NSH 缺陷而是宿主语言环境差异；`tests/platform-check` 显式传 `locale: "en-US"` 固定断言文案。
5. **本机不可运行的平台**：macOS（`nsh-macos-host` 需在 macOS 上构建）、Windows（`nsh-windows-host` 需在 Windows 上构建）、iOS/Catalyst（`ios` 运行时不对 linux-x86_64 发布）、Android（缺 Android SDK 与设备）。这些平台沿用同一份 TSX 与 NSH 文档描述的宿主能力，但**未做真机/模拟器验收**，需在各平台里程碑（macOS 首个验收、其余里程碑节点）补跑 `tests/platform-check` 与截图。
6. **既有组件测试的跨目标假设**：`tests/components/*.test.tsx` 以 headless 夹具（默认 iOS phone，`platform.desktop=false`）或显式 `platform: "linux"` 运行，部分断言依赖桌面/触控指针尺寸（如 28 vs 32pt 按钮高）、IME 组合（Linux 不支持）或首屏布局（GPUI 不上屏的节点 `viewStyle` 为 `null`）。W-17 未重写这 688 条组件测试；多端巡检以 `tests/platform-check` 与全量 headless 套件为准，真实宿主的逐组件截图对照属 W-18 打磨范围。
