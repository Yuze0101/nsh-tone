---
title: 矢量二维码
description: ToneQrCode —— Tone UI 的矢量二维码（C 类：TS 编码器 + Canvas）：零依赖 ISO/IEC 18004 字节模式编码器（版本 1–10、ECC L/M/Q/H、Reed–Solomon 交织、BCH 格式/版本信息、八掩码罚分评分、超容量返回溢出而非截断）绘制在 NSH `Canvas` 上并置于浅色纸面框内——圆角/圆点/方块模块、静区 4（最少 2）、可选中心 logo 徽章及不超过矩阵 22% 的 ECC-H 挖空、`invertOnDark` 深色纸面、标题行、经 `onExport`（或剪贴板）导出 SVG、本地化无障碍名称与溢出文案。
order: 112
group: core
---

# 矢量二维码

`ToneQrCode` 渲染 Tone 的二维码：TypeScript 编写的零依赖 ISO/IEC 18004 编码器驱动 Canvas 绘制（NSH 无 SVG），纸面框在深色主题下默认保持浅色纸面以保证手机摄像头可扫，支持可选 logo 徽章、标题与紧凑导出按钮。超出 V10 容量的载荷会渲染本地化的危险提示面板并调用 `onError`，绝不静默截断。

Tone 用内联 SVG 绘制并用 DOM 下载（`URL.createObjectURL` + anchor 点击）。NSH 以 Canvas 替代 SVG，导出按钮把独立 SVG 字符串交给 `onExport`（未提供时写入剪贴板）。

## 编码与矩阵

- **载荷**：`value` 的 UTF-8 字节；空字符串回退为 Tone 站点 URL（`https://tonenote.chendahuang.com`）。
- **模式 / 版本**：仅字节模式（`0100`），版本 1–10（21×21 至 57×57，V1–9 长度头 8 位、V10 为 16 位）。自动选择能容纳载荷的最小版本。
- **纠错**：`errorCorrectionLevel` L/M/Q/H，默认 `"M"`；设置 `logo` 时强制 `"H"`（显式等级被忽略，溢出文案同样体现该升级）。
- **流程**：GF(256) 运算（本原多项式 `0x11d`）；Reed–Solomon 生成多项式与每块校验字节；按 ISO 表分块并交织（先数据后校验）；定位图形与分隔符、时序图形、`QR_ALIGN_CENTERS` 对齐图形、`(n−8, 8)` 暗模块、BCH(15,5) 格式位（掩码 `0x5412`）双份写入及 V7+ 的 BCH(18,6) 版本块；之字形数据布局配合全部八个掩码（`(r+c)%2`、`r%2`、`c%3`、`(r+c)%3`、`(floor(r/2)+floor(c/3))%2`、`(r*c)%2+(r*c)%3 === 0`、`((r*c)%2+(r*c)%3)%2 === 0`、`((r+c)%2+(r*c)%3)%2 === 0`），按四条罚分规则评分（≥5 连段、2×2 块 ×3、类定位 `10111010000`/`00001011101` ×40、暗模块比例偏差 ×10），取最低分。
- **字节容量**（`getQrMaxBytes(version, ecc)`）：

| ECC | V1 | V2 | V3 | V4 | V5 | V6 | V7 | V8 | V9 | V10 |
|---|---|---|---|---|---|---|---|---|---|---|
| L | 17 | 32 | 53 | 78 | 106 | 134 | 154 | 192 | 230 | 271 |
| M | 14 | 26 | 42 | 62 | 84 | 106 | 122 | 152 | 180 | 213 |
| Q | 11 | 20 | 32 | 46 | 60 | 74 | 86 | 108 | 130 | 151 |
| H | 7 | 14 | 24 | 34 | 44 | 58 | 64 | 84 | 98 | 119 |

- **溢出**：`encodeQrMatrix` 返回 `{ ok: false, reason: "overflow", byteLength, maxBytes, ecc }`；组件渲染 `role="alert"` 面板并调用 `onError(new Error("QR payload (N bytes) exceeds ISO V10-<ecc> limit (M bytes)."))`。错误面板在宽 `max(120, min(size, 220))` 的内层中显示本地化标题（`Payload exceeds QR limit` / `内容超出二维码容量`）与详情（`N bytes > M bytes max (ECC-X)` / `当前 N 字节，ECC-X 上限 M 字节`），外边距 16pt、间距 8pt、内层间距 6pt、危险边框/浅底、20pt `circle-alert` 图形、14pt/600 danger-ink 标题与 12pt 等宽弱化详情。溢出时不渲染外框、标题行或导出按钮。

## 渲染与布局

- **Canvas**（`size × size`，默认 168）：把 `viewBox = n + 2 × quietZone` 等比缩放到正方形。定位眼：`+0.5` 处 6×6 描边 1 的环（半径 1.55；`square` 为 0）与 `+2` 处 3×3 核心（半径 0.7；`square` 为 0）。数据模块（暗色、非定位、且不在 logo 挖空区）按样式绘制：
  - `rounded`（默认）：内缩 0.08、尺寸 0.84、半径 0.28 的圆角方块；
  - `dots`：模块中心半径 0.39 的圆；
  - `square`：1×1 像素。
- **静区**：`quietZone` 个模块，有限值四舍五入并下限 2；默认 4。
- **Logo**：`logo` JSX 渲染在 `clamp(24, round(size × 0.2), 64)` pt 的方形徽章内，经忽略指针的覆盖层居中压在 Canvas 上，具备 md 圆角、1pt 边框、纸面底色与 `shadowXs`。Canvas 跳过居中挖空区 `[mid − half, mid + half + 1)`，`half = max(2, floor(n × 0.22 / 2))`，编码器升级至 ECC-H 以保持可恢复。
- **调色板**：默认（`invertOnDark` 关闭）`ink`、`paper`、`border` 读取浅色方案 token（`toneLightColor`），深色模式下仍为白纸黑码；`invertOnDark` 打开时读取当前方案（`toneColor`），深色模式下变为深纸浅码。标题与按钮文字仍跟随当前方案。
- **外框**：内边距 12pt、`radii.lg` 16pt 连续圆角、1pt 边框、纸面底色、`shadowXs`；四边比 Canvas 各大 26pt（如 168 → 194pt）。
- **根**：居中纵向列，间距 10pt，`flexShrink: 0`、`alignSelf: flex-start`、`userSelect: none`。
- **标题行**：当 `caption` 或 `downloadable` 存在时显示；横向居中行，间距 8pt。字符串标题为 13pt 弱化 `Text`；JSX/数字标题渲染在普通包裹视图中。`downloadable` 追加紧凑导出按钮：高 28pt（触控 40pt，并带命中扩展至 44pt）、左右内边距 8pt、间距 4pt、`radii.sm` 圆角、13pt 下载图形与 12pt/500 次级色标签；悬停为 `hover` 底 + ink 图形/文字，按下为 `active` 底并缩放 0.97，键盘焦点绘制双环焦点光晕。

## 导出

按下导出按钮时，以当前矩阵、静区、模块样式、调色板 ink/paper、`pixelSize = size` 以及存在 logo 时的徽章框调用 `serializeQrCodeSvg`。生成的独立 SVG 字符串（`viewBox` 以模块为单位、`width`/`height` 为像素尺寸、背景矩形、三组定位眼、挖空区外的样式化模块、圆角徽章矩形）与文件名（`downloadFilename`，默认 `"tone-qr.svg"`）传给 `onExport(svg, filename)`；未提供 `onExport` 时用 `Clipboard.writeText` 写入剪贴板。任意 JSX logo 不会嵌入 SVG（只绘制徽章占位）；Tone 则从 DOM 克隆实时 `<svg>` logo。

## 无障碍与区域

- Canvas 是单一 `role="image"` 元素，`accessible`，`accessibilityLabel` 取 `accessibilityLabel` / `ariaLabel` / `"aria-label"` 或本地化默认 `QR code for <value>` / `二维码：<value>`；`accessibilityDescription` 透传。根与外框、标题行不产生额外朗读标签。
- 溢出面板根（`base("error")`）具有 `role="alert"`。
- 区域：`props.locale` 或 NSH 区域；`zh*` 选择中文的无障碍名称、导出标签（`导出 SVG`）、溢出标题与详情，与 Tone 的 `isToneZhLocale` 行为一致。
- `testID` 后缀：`-frame`、`-canvas`、`-logo-overlay`、`-logo`、`-caption-row`、`-caption`、`-download`、`-download-text`、`-error`、`-error-icon`、`-error-title`、`-error-detail`。

## API —— ToneQrCode

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string` | — | 按 UTF-8 字节编码的文本或 URL；空值回退为 `https://tonenote.chendahuang.com` |
| `size` | `number` | `168` | Canvas 边长（pt；有限正数，否则 168） |
| `moduleStyle` | `"rounded" \| "dots" \| "square"` | `"rounded"` | 模块与定位眼几何 |
| `errorCorrectionLevel` | `"L" \| "M" \| "Q" \| "H"` | `"M"`（有 `logo` 时 `"H"`） | ISO 纠错等级；有 logo 时强制 H |
| `quietZone` | `number` | `4` | 静区模块数；有限值四舍五入并下限 2 |
| `invertOnDark` | `boolean` | `false` | 跟随当前主题表面/墨色；关闭时深色模式仍保持浅色纸面 |
| `logo` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | 纸面徽章中的中心图标；升级 ECC 至 H 并挖空中心 |
| `caption` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | 二维码下方与导出按钮同行的标题 |
| `downloadable` | `boolean` | `false` | 显示导出按钮 |
| `downloadFilename` | `string` | `"tone-qr.svg"` | 传给 `onExport` 的文件名 |
| `onError` | `(error: Error) => void` | — | 载荷超出 V10 容量时调用 |
| `onExport` | `(svg: string, filename: string) => void` | — | NSH 扩展：接收序列化 SVG 与文件名；未提供时复制 SVG 到剪贴板 |
| `locale` | `string` | NSH `locale()` | 文案区域（`zh*` → 中文） |
| `style` | `Live<ViewStyle \| undefined>` | — | 最后合并到根样式 |
| `className` / `class` | `string` | — | 根 class（`className` 优先） |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | 本地化默认 | 二维码图像的无障碍名称 |
| `accessibilityDescription` | `string \| null` | — | 二维码图像的读屏描述 |
| `testID` | `string` | — | 根 id；派生后缀见下表 |

别名：`QrCode`（同时为默认导出）、`ToneQrCodeProps` / `QrCodeProps`、`ToneQrCodeStyle` / `QrCodeStyle`、`ToneQrCodeEccLevel` / `QrCodeEccLevel`。

## testID

| 后缀（前缀为 `testID`） | 元素 |
|---|---|
| `-error` | 溢出警报根（`role="alert"`） |
| `-error-icon` | 20pt `circle-alert` 图形（`tone-danger` 着色） |
| `-error-title` | 本地化溢出标题 |
| `-error-detail` | 本地化字节/上限详情 |
| `-frame` | 包裹 Canvas（与 logo）的纸面外框 |
| `-canvas` | 带 `role="image"` 与无障碍名称/描述的 Canvas |
| `-logo-overlay` | 绝对居中覆盖层（设置 logo 时） |
| `-logo` | Logo 徽章 |
| `-caption-row` | 标题 + 导出按钮行（任一存在时） |
| `-caption` | 标题 `Text` 或 JSX 标题包裹视图 |
| `-download` | 导出 `Button`（无障碍标签 `Export SVG` / `导出 SVG`） |
| `-download-text` | 导出按钮标签 `Text` |

## look 导出与纯函数

`packages/tone/src/looks/qr-code.ts`：

- **常量**：`QR_CODE_DEFAULT_VALUE`、`QR_CODE_DEFAULT_SIZE`、`QR_CODE_DEFAULT_MODULE_STYLE`、`QR_CODE_DEFAULT_ECC`、`QR_CODE_LOGO_ECC`、`QR_CODE_DEFAULT_QUIET_ZONE`、`QR_CODE_MIN_QUIET_ZONE`、`QR_CODE_DEFAULT_FILENAME`、`QR_CODE_LOGO_BOX_MIN`、`QR_CODE_LOGO_BOX_MAX`、`QR_CODE_LOGO_BOX_RATIO`、`QR_CODE_LOGO_CUTOUT_RATIO`、`QR_CODE_LOGO_CUTOUT_MIN_HALF`、`QR_CODE_FINDER_OUTER_RADIUS`、`QR_CODE_FINDER_INNER_RADIUS`、`QR_CODE_DOT_RADIUS`、`QR_CODE_ROUNDED_INSET`、`QR_CODE_ROUNDED_SIZE`、`QR_CODE_ROUNDED_RADIUS`、`QR_CODE_FRAME_PADDING`、`QR_CODE_ROOT_GAP`、`QR_CODE_CAPTION_GAP`、`QR_CODE_DOWNLOAD_HEIGHT`、`QR_CODE_DOWNLOAD_HEIGHT_TOUCH`、`QR_CODE_DOWNLOAD_PAD_X`、`QR_CODE_DOWNLOAD_GAP`、`QR_CODE_DOWNLOAD_ICON_SIZE`、`QR_CODE_ERROR_PADDING`、`QR_CODE_ERROR_CONTENT_MIN`、`QR_CODE_ERROR_CONTENT_MAX`、`QR_CODE_ERROR_GAP`、`QR_CODE_ERROR_INNER_GAP`、`QR_CODE_ERROR_ICON_SIZE`、`QR_ALIGN_CENTERS`、`QR_RS_BLOCKS`。
- **编码器**：`gfMul`、`rsGeneratorPoly`、`rsComputeEc`、`computeFormatBits`、`computeVersionBits`、`getQrMaxBytes`、`shouldFlipMask`、`matchesFinderPenaltyPattern`、`scorePenalty`、`encodeQrMatrix`、`isQrCodeFinderCell`、`qrCodeFinders`。
- **解析与文案**：`resolveQrCodeStyle`、`isQrCodeEccLevel`、`resolveQrCodeEcc`、`resolveQrCodeQuietZone`、`resolveQrCodeSize`、`resolveQrCodeValue`、`resolveQrCodeLogoBox`、`resolveQrCodeDownloadFilename`、`qrCodeViewBoxSize`、`qrCodeCutout`、`resolveQrCodeLabel`、`resolveQrCodeExportLabel`、`resolveQrCodeOverflowTitle`、`resolveQrCodeOverflowDetail`、`qrCodeErrorMessage`、`qrCodePalette`。
- **绘制 / 序列化**：`drawQrCode(cx, width, height, options)`、`serializeQrCodeSvg(options)`。
- `qrCodeLook(options?)` 返回 `axis`、`size`、`invert`、`palette`、`logoBox`、`actionHeight` 及 `rootStyle`、`frameStyle`、`canvasStyle`、`logoOverlayStyle`、`logoBadgeStyle`、`captionRowStyle`、`captionTextStyle`、`downloadStyle`、`downloadHoverStyle`、`downloadActiveStyle`、`downloadFocusVisibleStyle`、`downloadContentStyle`、`downloadIconSize`、`downloadIconTint(hovered)`、`downloadLabelStyle(hovered)`、`downloadHitSlop`、`errorStyle`、`errorContentStyle`、`errorIconWrapStyle`、`errorIconSize`、`errorIconTint`、`errorTitleStyle`、`errorDetailStyle`。
- `packages/tone/src/theme.ts` 新增 `toneLightToken` / `toneLightColor`（与深色方案读取器对称），用于固定浅色纸面。

## 测量

- `tests/components/qr-code.test.tsx` 3/3 通过：（1）容量、GF(256)/RS 码字整除、BCH 格式/版本表、掩码、罚分（11×11 全空白 = 598）、版本选择含 UTF-8 中文、各 ECC 溢出、矩阵结构、解析与文案、调色板、各样式与挖空的 Canvas 操作计数、SVG 序列化与转义；（2）168/140/96 Canvas 对应外框 194/166/122pt、10pt 根间距、13pt 弱化标题、28pt / 12pt 500 导出按钮、中文标签、28pt 居中 logo 徽章、默认与自定义文件名的 `onExport`、英文/中文/ECC-H 溢出警报、`onError` 文案、响应式改值与溢出恢复；（3）深色方案下外框与 logo 徽章保持 `#ffffffff`、`invertOnDark` 外框变 `#171719ff` 并随切回浅色恢复、文字跟随方案。
- 截图：`docs/screenshots/qr-code/{light,dark}.png` 760×580（web 目标；内容 711×529 + 24/24 边距，双色目检）。画廊在 Rolling Number 后新增 **QR Code 矢量二维码** 卡片：画廊高度 headless footer 21144 → 21457（高 21191 → 21504）、web 20302 → 20615（1100×20615 双色重拍并裁剪底部目检）。
- look-guard 3/3、audit 448 文件 0 MUST/SHOULD、全量 `node scripts/run-tests.ts` 19/19、strict gate PASS（123/222）。

## 与 Tone 的差异

- **SVG → Canvas**：Tone 使用 `<svg>`/`<g>`/`<rect>`/`<circle>`；NSH 无 SVG，`drawQrCode` 在 `Canvas` 上绘制相同几何（Canvas 与导出 SVG 都复现相同定位眼与模块形状）。
- **下载 → `onExport` / 剪贴板**：Tone 克隆 DOM 并用 anchor 点击下载 `downloadFilename`。NSH 无文件下载与 DOM，导出按钮序列化 SVG 字符串并调用 `onExport(svg, filename)`（NSH 扩展）；未提供处理函数时用 `Clipboard.writeText` 写入剪贴板。
- **Logo 导出**：Tone 把实时 `<svg>` logo 克隆进导出；NSH 的 `logo` 是任意 JSX，无法序列化，因此只绘制徽章占位；屏幕上 logo 仍作为 JSX 徽章覆盖层正常渲染。
- **`invertOnDark` 语义 / 浅色固定**：Tone 给外框子树加 `.light` / `data-tone-mode="light"` 让 CSS 变量在深色模式下解析为浅色（包括 logo 内容）。NSH 没有 CSS 变量子树或局部浅色方案作用域，因此用 `toneLightColor` 把外框、徽章表面/边框与 Canvas 墨色固定到浅色方案；任意 JSX logo 内容本身仍跟随环境主题。
- **`data-slot` / `data-*` 属性**：Tone 设置 `data-slot="qr-code"`、`data-style`、`data-ecc`、`data-version`、`data-error="overflow"`、`data-tone-mode`；NSH 无 data 属性（以 `testID` 后缀与无障碍数据替代）。
- **错误根**：Tone 的溢出根容器本身带 `role="alert"`；NSH 中警报是 `-error` 子节点（外层根在正常/溢出之间保持稳定），沿用同样的危险配方与本地化文案。
- **NSH 新增**：`onExport`、`accessibilityLabel` / `ariaLabel` / `aria-label` 名称覆盖、`accessibilityDescription`、`testID` 后缀、`toneLightColor` / `toneLightToken`、对 `moduleStyle` / `errorCorrectionLevel` / `size` / `quietZone` 的输入清理，以及导出的编码器/辅助函数面。
- **图像角色**：SVG `role="img"` 映射为 NSH Canvas `role="image"`；无障碍标签默认使用相同的本地化字符串。
