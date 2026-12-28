---
title: Lightbox 媒体灯箱
description: ToneLightbox — Tone UI 的全屏常暗图片查看器在 NSH 上的实现（bucket B：base Dialog + Image）：92% 深色遮罩、玻璃头部（计数/标题/说明 + 关闭钮）、居中舞台与圆形上一张/下一张、计算适配图片盒（宽 90% / 高 72%）、16pt 圆角与大阴影、加载环与错误 alert 卡片、浮动玻璃控制胶囊（上/下张、缩小、重置 1:1/百分比、放大、旋转 90°、下载）、缩略图 tab 轨、0.5–4× 缩放、滚轮/捏合/拖拽手势、键盘快捷键、中英文案；全部使用深色方案 Tone token，不受应用深浅色影响。
order: 74
group: core
---

# Lightbox 媒体灯箱

`ToneLightbox` 是 Tone 的全屏图片查看器，在 NSH 上以 **base `Dialog` 模态 +
`Image` 组合** 自建。它像 Tone 的 `data-tone-mode="dark"` portal 一样刻意保持
常暗：全窗口根节点铺满 92% 的深色 `tone-bg`（`#0a0a0beb`），所有颜色通过
`toneDarkColor` / `toneFinishes("dark")` / `toneGlassStyle("floating", { polarity:
"dark" })` 读取深色 token，因此应用在浅色与深色之间切换不会改变灯箱配色。
头部（900pt 桌面窗口上高 58pt）包含玻璃计数胶囊 `index / count`（仅多项时）、
14pt/500 标题与 13pt 弱化说明列，以及 36pt 圆形玻璃关闭钮。舞台占据剩余高度，
40pt 圆形玻璃上一张/下一张固定于两侧垂直居中（桌面 20pt / 触控 12pt 内缩）。
图片适配到最多窗口宽 90%、高 72%，不超过自然尺寸，16pt 圆角与 `shadowLg`；加载时
图片隐藏并显示 24pt 旋转环，失败时替换为 `role="alert"` 卡片（`tone-bg-surface`、
`tone-border-strong`、16pt 圆角、居中 `circle-x` 与 14pt/500 墨色文字）。

底部包含浮层纸面控制胶囊（`role="toolbar"`、胶囊圆角、6pt 内边距、深色 `popover`
纸面、1pt `tone-border-strong` 与深色 `shadowPopover`）：上一张/下一张（仅多项）、缩小、52pt 重置钮（显示
`1:1` 或缩放百分比）、放大、旋转 90°、下载（允许时），下方为横向缩略图 tab 轨
（44pt 圆角缩略块，激活项墨色边 100% 与 1.05 缩放，非激活发丝边 55%）。缩放限制
0.5–4×，步进 0.25；旋转每次 90°；重置回到 1×、0° 与零平移。滚轮与触控板捏合
缩放，双击在 2× 与还原间切换，放大后拖拽在边界内平移，1× 时横向拖拽切换上/下张、
向下拖拽关闭。打开期间通过 NSH keymap 绑定键盘快捷键：Left/Right、Home/End、
+/-、0、R。导航可受控（`index` / `onIndexChange`）或非受控（`defaultIndex`），
默认循环（`loop`），并在打开的幻灯片源变化时重置缩放/旋转/平移与媒体状态。

```tsx
import { signal } from "nsh";
import { ToneLightbox, type ToneLightboxItem } from "nsh-tone";
import photo1 from "./photo-1.png";
import photo2 from "./photo-2.png";

const ITEMS: ToneLightboxItem[] = [
  { src: photo1, title: "Mountain lake", caption: "Dawn over the ridge", alt: "Mountain lake at dawn" },
  { src: photo2, title: "Forest path", caption: "Light through the pines", alt: "Forest path" },
];

function Viewer() {
  const open = signal(false);
  const index = signal(0);
  return (
    <ToneLightbox
      open={open()}
      onClose={() => open.set(false)}
      items={ITEMS}
      index={index()}
      onIndexChange={(next) => index.set(next)}
    />
  );
}
```

## 类型

```ts
export interface ToneLightboxItem {
  src: string | ImageAsset;
  alt?: string;
  title?: string;
  caption?: string;
  thumbnail?: string | ImageAsset;
  downloadUrl?: string;
  downloadName?: string;
}
```

## API — ToneLightbox

`ToneLightbox`（别名 `Lightbox`、`LightboxItem`、`LightboxProps`；默认导出）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `open` | `boolean` | — | 受控可见性；没有可渲染项（`items` 为空）时关闭 |
| `onClose` | `() => void` | — | 关闭请求：关闭钮、空白舞台按压、向下拖拽、Escape/返回或 base Dialog 关闭变化 |
| `items` | `ReadonlyArray<ToneLightboxItem>` | — | 幻灯片列表；`src` 接受 URL、`asset:/…` 路径或导入的 `ImageAsset` |
| `index` | `number` | — | 受控当前索引（夹取到项范围） |
| `defaultIndex` | `number` | `0` | 非受控初始索引 |
| `onIndexChange` | `(index: number) => void` | — | 每次导航变化时以新索引调用 |
| `loop` | `boolean` | `true` | 首尾循环；`false` 时隐藏/禁用边缘导航 |
| `showThumbnails` | `boolean` | `true` | 多项时显示缩略图 tab 轨 |
| `allowDownload` | `boolean` | `true` | 在控制胶囊中显示下载钮 |
| `onDownload` | `(item: ToneLightboxItem, index: number) => void` | — | 自定义下载；未提供时用 `openUrl` 打开 http/https 的 `downloadUrl ?? src` |
| `closeOnBackdropClick` | `boolean` | `true` | 空白舞台按压或向下拖拽关闭；`false` 时仅关闭钮/Escape 可关 |
| `locale` | `Live<string \| undefined>` | `"en"` | 默认文案与读屏名称语言（`zh*` → 中文） |
| `accessibilityLabel` | `string \| null` | — | NSH 扩展：覆盖对话框读屏名称（默认标题 → alt → `Image lightbox` / `图片预览`） |
| `style` | `Live<ViewStyle \| undefined>` | — | NSH 扩展：合并到全屏根节点样式 |
| `class` / `className` | `string` | — | 根节点类名（`className` 优先） |
| `testID` | `string` | — | 对话框测试 ID；派生 `-root`、`-header`、`-counter`、`-title`、`-caption`、`-close`、`-stage`、`-prev`/`-next`、`-frame`、`-image`、`-loading`/`-loading-ring`、`-error`、`-footer`、`-toolbar`、`-toolbar-prev`/`-toolbar-next`、`-zoom-out`/`-zoom-reset`/`-zoom-in`、`-rotate`、`-download`、`-thumbs`、`-thumb-${index}` |

## Look 导出（`looks/lightbox.ts`）

- `LightboxLookOptions { style?: Live<ViewStyle | undefined> }`
- `lightboxLook(options)` 返回常暗 getter/方法：
  - 色值：`ink`、`inkMuted`、`accent`（深色 token）。
  - 根/头部：`rootStyle`（flex 1、宽 100%、column space-between、overflow
    hidden、92% 深色 `tone-bg` `#0a0a0beb`）；`headerStyle`（row
    space-between、gap 12、水平 16、上 `max(14, safeArea.top)`、下 8）；
    `headerInfoStyle`（row gap 10、minWidth 0）；`counterStyle`（深色
    glass-floating 胶囊、10/2 内边距、1pt 边）；`counterTextStyle`（13pt/500
    深色 ink 等宽）；`titleGroupStyle`；`titleStyle`（14pt/500 深色 ink
    单行）；`captionStyle`（13pt 深色 ink-muted 单行）。
  - 按钮：`iconButtonStyle(size)`（深色 glass-floating 圆形、1pt 边、110ms
    transform/opacity 过渡）；`iconButtonActiveStyle`（scale 0.95）；
    `iconButtonFocusVisibleStyle`（深色焦点环：2pt 深色 bg、4pt 深色 accent、
    6pt 22% accent）；`toolbarButtonStyle`（36×36 透明圆）；`toolbarResetButtonStyle`
    （minWidth 52、高 36、胶囊）；`toolbarButtonHoverStyle`（深色
    `tone-bg-hover`）；`toolbarButtonActiveStyle`（scale 0.95）；
    `toolbarButtonFocusVisibleStyle`（深色焦点环）；
    `toolbarButtonDisabledStyle`（0.45）；`toolbarResetTextStyle`
    （13pt/500 深色 ink 等宽）；`dividerStyle`（1×16 深色 `tone-border`）。
  - 舞台/媒体：`stageStyle`（grow/shrink、minHeight 0、居中、overflow hidden、
    水平内边距 指针 56 / 触控 16、垂直 8、relative）；`navWrapStyle(side)`
    （绝对垂直居中、左/右 20 或 12、宽 40、zIndex 20）；`frameStyle(width,
    height)`（计算盒、最小 200×160）；`imageStyle`（宽高 100%、
    `objectFit: "contain"`、16pt 圆角、深色 `shadowLg`、160ms opacity）；
    `loadingStyle`（绝对铺满居中、pointerEvents none）；`loadingRingStyle`
    （24×24、半径 12、2pt 22% 深色 ink 环 + 不透明顶弧）；`errorStyle`
    （column 居中 gap 8、16pt 圆角、1pt 深色 `tone-border-strong`、深色
    `tone-bg-surface`、32/40 内边距）；`errorTextStyle`（14pt/500 深色 ink
    居中）。
  - 底栏/工具栏：`footerStyle`（column 居中 gap 10、水平 16、上 8、下
    `max(16, safeArea.bottom)`）；`toolbarStyle`（深色 glass-floating 胶囊、
    row、gap 指针 6 / 触控 4、padding 6、maxWidth 100%、overflow hidden）；
    `thumbScrollStyle`（maxWidth 100%）；`thumbRailStyle`（row gap 6、8/2
    内边距）；`thumbStyle(active)`（44×44、6pt 圆角、1pt 深色 ink 边 +
    100% + scale 1.05，或深色 `tone-border` + 55% + scale 1，110ms 过渡）；
    `thumbHoverStyle(active)`（非激活 0.9）；`thumbFocusVisibleStyle`；
    `thumbImageStyle`（铺满 cover）；`dashStyle`（10×1.5 缩小横条）。
- `theme.ts` 新增 `toneDarkToken(name)` / `toneDarkColor(name)`：在不改变应用
  外观的前提下解析深色方案 token（按主题配置缓存派生的深色表）。

## 行为、键盘与上下文

- **模态呈现**：base `nsh/base` `Dialog` 提供模态层、焦点陷阱/归还、Escape/返回
  与淡入淡出。对话框弹出样式为 `{ flex: 1 }`，内部根节点铺满窗口并显示深色
  遮罩。打开时焦点移到关闭钮（快捷键立即可用）；`closeOnEscape` 经
  `onOpenChange` 调用 `onClose`。base 对话框的 backdrop 按压被禁用；改由舞台
  自身的按压（空白区域，受 `closeOnBackdropClick` 控制）关闭，头部/底栏与按钮
  按压不会关闭。全屏根节点在任意应用配色下都是常暗表面。
- **导航**：`goTo` 在 `loop` 为真时正取模循环，否则夹取；忽略原地移动；更新非
  受控索引或调用 `onIndexChange`；若来自缩略图轨则恢复焦点到激活缩略图。索引或
  源变化时重置缩放、旋转、平移，并在源变化或关闭时重置媒体状态（`loading`、
  自然尺寸）。计数 `1 / 4` 仅多项显示；舞台上一张/下一张按钮仅在 canPrev /
  canNext 时渲染；工具栏上一张/下一张在多项时保留并在边缘禁用（45%）；缩略图
  为带 `selected` 的 `role="tab"`，仅激活项可聚焦，按压直接跳转。
- **缩放/旋转/平移**：缩放步进 0.25，范围 0.5–4×；`zoom-out` 在 0.5 禁用，
  `zoom-in` 在 4 禁用；重置钮仅在缩放 1 且旋转为 360 倍数时显示 `1:1`，否则显示
  四舍五入的缩放百分比（因此 1× 旋转 90° 时显示 `100%`）。旋转每次加 90°。
  平移限制为水平 `max(80, (zoom - 1) × 窗口宽 × 0.45)`、垂直
  `max(80, (zoom - 1) × 窗口高 × 0.36)`，缩放 ≤1 时归零。
- **手势**：舞台滚轮每次缩放 0.25 步（触控板精细 delta 更小，方向由 `delta.y`
  决定）；触控板捏合（`onPinch`）按每步 `1 + delta` 缩放；原生手指捏合
  （`pinch`）在手势结束时读取并乘入缩放。双击（偶数点击 2、4…）在 2× 与还原间
  切换。放大后的图片用原生 pan 平移并在结束时夹取到边界；1× 时水平拖拽超过 64pt
  （或快速水平速度且超过 16pt）在可用时切到上/下一张，向下拖拽超过 96pt（或快速
  向下速度且超过 24pt）在 `closeOnBackdropClick` 为真时关闭。
- **键盘**：打开期间通过 `keymap.bind` 绑定快捷键（`when: "always"`、
  `overFocused: true`，关闭/卸载时移除）：`ArrowLeft`/`ArrowRight` 导航，
  `Home`/`End` 多项时跳首末，`plus`/`=` 放大 0.25，`minus` 缩小 0.25，`0`
  重置，`r`/`R` 顺时针旋转 90°。记录缩略图焦点，便于方向键导航后焦点仍留在激活
  缩略图上。Escape 与 Android 返回由 base Dialog 关闭。关闭钮、工具栏与缩略图
  控件是普通可聚焦可按压项；舞台与图片框不作为 Tab 停靠点。
- **下载**：提供 `onDownload(item, index)` 时调用它；否则仅对 http/https 的
  `downloadUrl`（或字符串 `src`）调用 NSH `openUrl`（其它协议与内置 `asset:`
  源在无回调时不动作）。`downloadName` 为 Tone 对齐而接受；NSH `openUrl` 不设置
  文件名。
- **媒体状态**：舞台初始为 `loading`（旋转环、图片透明度 0）。`Image.onLoad`
  保存自然像素尺寸并设为 `loaded`，图片 160ms 淡入；`Image.onError` 换成错误
  卡片（`role="alert"`、`Failed to load image` / `图片加载失败`）。自然尺寸按
  `min(maxW / w, maxH / h, 1)` 适配——绝不放大——其中 `maxW` 为
  `min(舞台宽 − 112（指针）或 32（触控）, 窗口宽 90%)`、`maxH` 为
  `min(舞台高 − 16, 窗口高 72%)`；未知尺寸时使用夹取后的 320×200 兜底盒。加载环
  在 `reduceMotion()` 为假时使用 `animate-spin`。
- **语言**：`locale` 以 `zh` 开头时选择中文文案与读屏名称：`图片预览`、
  `关闭预览`、`上一张`/`下一张`、`缩小`、`重置 1:1 比例`、`放大`、
  `顺时针旋转 90°`、`下载原图`、`图片控制栏`、`缩略图列表`、`第 N 张图片`、
  `图片加载失败`；否则英文（`Image lightbox`、`Close lightbox`、
  `Previous image`/`Next image`、`Zoom out`、`Reset zoom to 1:1`、`Zoom in`、
  `Rotate 90 degrees`、`Download image`、`Image controls`、`Thumbnails`、
  `Image N`、`Failed to load image`）。工具栏上/下张为 `Previous`/`Next`
  （`上一张`/`下一张`）。

## 实测

- **浅色结构（linux 指针，900×650，应用浅色方案）**：对话框 `role="dialog"`
  名 `Mountain lake`；根 900×650 位于 (0,0)，遮罩 `#0a0a0beb`。头部 900×58；
  计数 58×22 位于 (16,21)，深色纸面 `#1d1d20ff`、胶囊圆角、1pt `#3f3f44ff`
  边、深色 popover 两层阴影 `{0,12,32,-8,#0000008f}`、`{0,4,10,-2,#00000057}`；标题 136×17 位于
  (84,16) 14pt/500 `#fafafaff`；说明 136×15 位于 (84,33) 13pt/400
  `#b4b4baff`；关闭 36×36 位于 (848,14)，半径 18，同玻璃
  （`Close lightbox`）。舞台 900×460（y=58）；上一张 40×40 位于 (20,268)，
  下一张 40×40 位于 (840,268)，半径 20，同玻璃。加载兜底框/图片 320×200 位于
  (290,188)；图片透明度 0、16pt 圆角、阴影 `{0,18,42,-10,#000000a3,inset:false}`；
  加载环 2pt 边，顶 `#fafafaff`、其余 `#fafafa38`。底栏 900×132（y=518）；
  工具栏 340×50 位于 (280,526)，深色玻璃胶囊；操作钮 36×36 位于 y=533，x
  287 / 329 / 382 / 482 / 535 / 577；重置 52×36 位于 x=424，13pt/500
  `#fafafaff` `1:1`；缩略图 210×48 位于 (345,586)；缩略图 0 44×44 位于
  (353,588)，opacity 1、1pt `#fafafaff` 边、6pt 圆角；缩略图 1 位于
  (403,588)，opacity 0.55、1pt `#262629ff` 边；tablist `Thumbnails` 4 个 tab。
  关闭钮结束对话框并记录 `closed gallery`。
- **导航**：下一步 → `2 / 4`、`Forest path` / `Light through the pines`、
  `onIndexChange(1)`；缩略图 1 选中、缩略图 0 opacity 0.55。上一步回到 1；
  在 0 时上一步循环到 `4 / 4 Ocean cliffs`（索引 3）。缩略图 2 直接跳到
  `3 / 4 Desert dunes`。焦点在对话框内时 Right/Home/End/Left 切换索引；1×
  时 −120pt 横向拖拽从 0 到 1；+140pt 向下拖拽关闭（`closed gallery`）。
- **缩放与旋转**：放大 125%，缩小回 `1:1`；缩小两次到 50% 且缩小钮禁用；放大
  十二次到 400% 且放大钮禁用（仍可缩小）；重置回 `1:1`。1× 旋转显示 `100%`
  （非 `1:1`），重置回 `1:1`。滚轮 −120 → 125%，+120 → 1:1。`plus`/`minus`/
  `r`/`0` 与按钮一致。图片框上两次点击切到 200%，下一对点击回到 `1:1`。
- **遮罩/Escape/无 chrome/单项**：在舞台左上角 (4,4) 按压与 Escape 都关闭并记录
  `closed gallery`。`loop={false}`、`showThumbnails={false}`、
  `allowDownload={false}`、`closeOnBackdropClick={false}`（900×650）：在
  第 1 张没有上一张钮、有下一张，无缩略图/下载，工具栏 298×50 位于
  (301,584)，工具栏上一张禁用且 opacity 0.45；按压图片框不关闭；两次下一张后
  为 3/3，舞台下一张消失、工具栏下一张禁用且 0.45。单项：无计数、缩略图、舞台
  箭头或工具栏上/下张；文本 `SoloOne image1:1`；下载经 `openUrl` 打开
  `https://example.com/solo.png`。
- **中文与错误**：`locale="zh-CN"` 得到对话框名 `雪山湖泊`、
  `1 / 2雪山湖泊清晨的山脊1:1`，名称 `关闭预览`、`上一张`、`下一张`、
  `图片控制栏`、`缩小`、`重置 1:1 比例`、`放大`、`顺时针旋转 90°`、`下载原图`、
  `缩略图列表`，tab `雪山湖泊`/`森林小径`；下一张为
  `2 / 2森林小径松林透光1:1`。`https://example.com/missing.png` 加载失败
  （`failImages`）显示 `role=alert` `Failed to load image`；错误卡 220×130 位于
  (340,252)（900×650），`#171719ff` 底、16 圆角、1pt `#3f3f44ff` 边、
  14pt/500 `#fafafaff` 字；加载视图消失。
- **主题独立**：在浅色应用方案打开与切换到深色后再次打开，根均为
  `#0a0a0beb`、关闭钮 `#1d1d20ff`、工具栏 `#1d1d20ff`、标题 `#fafafaff`、
  重置文字 13pt `#fafafaff`；`onDownload` 记录 `Mountain lake:0` 与
  `Desert dunes:2`。
- **Web 截图（760×820）**：根 760×820；头部 760×58；舞台高 630；图片盒
  648×432 位于 (56,157)（960×640 自然尺寸适配到宽 90% / 高 72%）；底栏
  760×132 位于 y=688；工具栏 340×50 位于 (210,696)；缩略图 210×48 位于
  (275,756)；加载后图片 opacity 1。浅色截图是第 1/4 张 `Mountain lake`；
  深色应用截图切到第 2/4 张 `Forest path`——两者使用同一常暗配色。画廊卡片
  `Lightbox 媒体灯箱` 新增 478×72（web 73）演示行，不改变画廊高度（headless
  13920 / web 13240）。

## 与 Tone 的差异

- **呈现**：Tone 经 `TonePortal` + Framer Motion 做淡入/缩放/滑动进出场与拖拽
  耦合遮罩透明度/缩放；NSH 用 base `Dialog`（`animation="fade"`、style
  `flex: 1`），无滑动/缩放进场与拖拽耦合遮罩动画。打开时把焦点放到关闭钮
  （对应 Tone 的对话框 a11y 焦点陷阱），快捷键在打开期间通过 NSH keymap 绑定。
- **手势**：Tone 的 `@use-gesture` 拖拽/捏合带实时回弹与速度处理；NSH 用原生
  pan/pinch animated value、`onWheel` 与点击计数。放大后拖拽结束时夹取平移；
  1× 拖拽先把图片弹回再导航/关闭；手指捏合在手势结束时应用缩放（过程中无实时
  预览），触控板捏合按 delta 实时缩放。向下拖拽时遮罩不会淡出或缩小。
- **常暗配色**：Tone 通过 portal 强制 `.dark` token；NSH 通过
  `toneDarkColor`/`toneDarkToken` 按当前主题配置计算深色 token 表，并显式使用
  `toneFinishes("dark")`。遮罩为 92% 深色 `tone-bg`（`#0a0a0beb`），与 Tone 的
  `tone-modal-scrim` 一样不模糊。
- **玻璃表面**：浮动控件使用与 `glassSurfaceLook("floating")` 相同的深色实底优先
  `.tone-glass-floating` 配方：`popover` 底（`#1d1d20`）、1pt `tone-border-strong`
  （`#3f3f44`）、深色 `shadowPopover`（`0 12px 32px -8px rgba(0,0,0,0.56),
  0 4px 10px -2px rgba(0,0,0,0.34)`），无背景模糊；不需要 `ToneGlassSurfaceProvider`
  层级上下文。
- **图标**：Tone 用 Lucide `ChevronLeft`、`ZoomIn`、`ZoomOut`、`ImageOff`；
  NSH 内置子集没有 `chevron-left`、缩放与 image-off 图标，因此上一张由
  `chevron-right` 旋转 180°，缩小为 10×1.5 横条，放大用 `plus`，旋转用
  `refresh-cw`，下载用 `download`，错误用 `circle-x`，关闭用 `x`。
- **图片尺寸与状态**：Tone 的 `<img>` 使用 CSS `object-contain` +
  `max-h-[72vh] max-w-[90vw]` 固有尺寸；NSH 用 `onLayout` 测量舞台、由
  `Image.onLoad` 读取自然像素尺寸后计算适配盒（不放大，未知尺寸时 320×200
  兜底），并在 `loaded` 后以 160ms 淡入。加载使用深色 token 样式的 24pt 旋转环
  （Tone 用 `ToneSpinner`）；错误使用相同文案与深色 token 的卡片。图片除字符串
  外也接受 HTML `ImageAsset` 导入。
- **下载**：Tone 创建带 `downloadName` 的浏览器 anchor；NSH 优先调用
  `onDownload`，否则只对 http/https URL 调用 `openUrl`。`downloadName` 仅为对齐
  而接受，无回调时不生效；`asset:` 源在没有 `onDownload` 时不动作。
- **语言与扩展**：Tone 用 `ToneLocale`；NSH 接受 `locale?: Live<string |
  undefined>`（`zh*` → 中文）。NSH 新增 `testID`、`class`/`className`、`style`、
  `accessibilityLabel`、`ImageAsset` 源与派生测试 ID；缩略图焦点恢复改用
  `setTimeout(0)` + ref，而非 DOM `scrollIntoView` 与 `requestAnimationFrame`。
- **无音效/触感**：NSH 查看器不触发 Tone 的 tick 音效与选择/轻撞触感反馈。
- **禁用工具栏按钮**：Tone 将禁用的胶囊操作钮降到 35%；NSH 使用 45% 以符合 TONE-022 审计下限。
