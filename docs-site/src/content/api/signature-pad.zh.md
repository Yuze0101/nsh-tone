---
title: 手写签名板
description: ToneSignaturePad —— 基于 NSH Canvas 的 Tone 手写签名板（C 类：Canvas + pan）：内凹 field-surface 卡片，含 176pt 绘制舞台、可选虚线基线、居中引导文案、已签名状态/提示底栏（容器低于 320pt 隐藏提示）与撤销/清空按钮；响应者驱动的压感笔迹（1.2pt 采样、二次曲线中点平滑、圆头圆角、0.65–1.45× 压力权重）、tone-ink 实时墨迹、每次提交笔画后通过 NSH OffscreenCanvas 导出 PNG data URL（headless 用纯 JS 栅格化 + PNG 兜底），撤销/清空回报 null；支持 invalid / disabled / readOnly、ToneField/Fieldset/Form 注册与 ToneCollapse 行内 danger-ink 错误。
order: 107
group: core
---

# 手写签名板

`ToneSignaturePad` 是 Tone 的**手写签名板**（C 类：Canvas + pan）：内凹的 field-surface 卡片内含固定高度的绘制舞台、可选虚线基线、在首次提交笔画前显示的居中引导文案，以及带签名状态或提示与撤销/清空按钮的底栏。笔迹由 NSH `Canvas` 以压感调制的二次曲线绘制；每次提交笔画通过 `onChange` 导出 PNG data URL，清空或撤销至空时回报 `null`。组件接入 `ToneField`、`ToneFieldset`、`ToneForm`，并通过 `ToneCollapse` 展示行内错误。

Tone 的实现使用 DOM `<canvas>`、pointer capture、隐藏 `<input>` 与 `canvas.toDataURL()`。NSH 没有这些 DOM 设施：舞台是原生 `Canvas` 元素，笔画通过 Canvas 上的响应者系统接管，表单值经 `useToneFormValue` 注册，PNG 导出在平台支持时使用 NSH 原生 `OffscreenCanvas`（缩放 = `pixelRatio()` 钳制到 3），在 headless 测试运行时退回到纯 JS 栅格化 + PNG 编码器。

## 布局与几何

| 元素 | 取值 |
|---|---|
| 舞台（`height`） | 默认 176pt；有限正数，否则 176 |
| 紧凑阈值 | `height < 110`：基线与引导更靠近底边 |
| 卡片 | 内凹 field surface（`tone-bg-input`）、1pt `tone-border-control` 边框（invalid 时为 danger）、`lg` 16pt 圆角、`inputTrough` 阴影、裁剪、宽度 100%、纵向布局 |
| 基线（`showBaseline`，默认 true） | 1pt 虚线 `tone-border`，左右内缩 20pt，距舞台底 32pt（紧凑时 16pt） |
| 引导 | 绝对居中说明文案，`caption` 14pt `tone-ink-faint`，底部内边距 16pt（紧凑 8pt）；有已提交笔画后隐藏 |
| 底栏 | 横向 space-between、间距 8pt、顶部 1pt `tone-border-subtle`、`tone-bg-subtle` 填充、左右 12pt / 上下 6pt 内边距 |
| 状态/提示 | 12pt `tone-ink-muted`，单行、可收缩；容器宽度低于 320pt 时隐藏提示（`SIGNATURE_PAD_HINT_MIN_WIDTH`，对应 Tone 的 `hidden @[320px]:inline`） |
| 已签名状态 | 13pt `tone-ink-secondary` 对勾图标 + `Signed · N strokes` / `已签名 · N 笔`（12pt muted 文本） |
| 操作按钮 | 指针 28pt / 触控 40pt 高；左右内边距 8pt、间距 4pt、`sm` 6pt 圆角、透明填充；12pt medium `tone-ink-secondary` 文本 + 13pt 图标；悬停 `tone-bg-hover` + ink，按下 `tone-bg-active` + 0.97 缩放，110ms 颜色过渡；聚焦可见双环；禁用透明度 0.45；触控 hit-slop 补足到 44pt |
| 卡片禁用 | 透明度 0.45，拒绝绘制；readOnly 保持不降透明度并拒绝绘制 |
| 行内错误 | 13pt medium `tone-danger-ink` + 12pt 告警图标，顶部间距 4pt，置于 `ToneCollapse`（`unmountOnExit`） |

## 笔迹模型与绘制

- **采样点**：`{ x, y, pressure }`，坐标单位 pt。压力在有限且为正时使用事件 `pressure`，否则取 `0.5`。移动点与上一点距离小于 `1.2pt`（`SIGNATURE_PAD_MIN_POINT_DISTANCE`）时跳过；移动不会跨笔画追加。
- **压力权重**：`clamp(0.75 + pressure × 0.65, 0.65, 1.45)` 乘以 `strokeWidth`（默认 2.2pt；有限正数，否则 2.2）。
- **单点笔画**：填充圆点，半径 `strokeWidth × 0.55`。
- **多点笔画**：第 `i = 1..n-1` 段从上一点中点（`i = 1` 时取首点）绘制二次曲线到下一中点（最后一段取末点），以前一采样点为控制点，线宽为 `strokeWidth × weight(当前采样点)`；圆头端点与圆角连接。
- **墨色**：屏幕 Canvas 使用 `tone-ink`（浅色主题深墨、深色主题浅墨），随着笔画、尺寸、主题或线宽变化经 NSH 响应式 `Canvas draw` 重新录制。导出 PNG 默认 `tone-neutral-950`（可由 `exportInkColor` 覆盖），确保任意主题下打印/PDF 均为深墨。
- **绘制生命周期**：未禁用/只读时 `onStartShouldSetResponder` 接管触摸；`onResponderGrant` 开始一笔并返回 `true`（阻止滚动/原生平移）；`onResponderMove` 追加采样；`onResponderRelease` 与 `onResponderTerminate` 提交；拒绝终止请求。进行中的笔画尚不算“已签名”：引导、状态与撤销/清空按钮只在松手提交时变化，与 Tone 在 `emitChange` 中更新的 `signed` 状态一致。

## 撤销、清空与 PNG 导出

- **撤销** 移除最后一笔并重新导出剩余笔画；无笔画时禁用。**清空** 移除全部笔画，立即回报 `onChange(null)` 并恢复引导与提示。两个按钮在禁用、只读或未签名时禁用；结果为空时同步回报 `null`。
- **导出**：非空提交后导出快照为 PNG data URL：
  - 尺寸：`max(1, round(width × scale)) × max(1, round(height × scale))`，其中 `scale = resolveSignaturePadExportScale(pixelRatio())`（钳制到 1..3）；`width`/`height` 是 Canvas 布局尺寸（pt）。
  - 原生路径：`new OffscreenCanvas(width, height)` → `drawSignaturePadStrokes` 绘制 → `convertToBlob({ type: "image/png", scale })` → `blob.arrayBuffer()` → base64 data URL。
  - 兜底路径（`convertToBlob` 拒绝时，例如 headless 测试，或平台不渲染离屏画布）：`rasterizeSignaturePadStrokes` 以相同像素尺寸把相同图元栅格化到 RGBA 缓冲，再 `encodeSignaturePadPng` 写出合法 PNG（8-bit RGBA、stored deflate 块、CRC32 + Adler32、IEND CRC `AE426082`）。
  - 成功时 `onChange` 收到 `data:image/png;base64,…`，失败或画布区域为空时收到 `null`。导出为异步；运行计数器在新的提交或清空发生时丢弃过期导出。`dataUrl` 同时作为 `name` 对应的值注册到 `ToneForm`。
- **挂载时不触发 onChange**；表单初始值为 `""`。

## 无障碍、表单与语言

- **Canvas**：`role="image"`，可访问名称优先取显式 `accessibilityLabel` / `ariaLabel` / `aria-label`，否则取本地化的 `Handwritten signature canvas` / `手写签名画布`。可访问描述合并行内错误、field 错误、`aria-describedby`、field 描述与 `accessibilityDescription` 中首个去重非空项。
- **按钮**：NSH `nsh/base` `Button`（`role="button"`，键盘可激活），本地化名称 `Undo last stroke` / `撤销上一笔`、`Clear signature` / `清空签名`；禁用状态对辅助技术可见并拒绝按压。
- **错误**：行内错误行为 `role="alert"`；invalid 同时把卡片边框切为 `tone-danger`。`ToneCollapse` 退出期间保留最后一条消息。`error` 接受字符串或 `true`；`false` 抑制继承的表单错误消息。`hasError` 综合显式 `error`、`invalid`、表单错误、field invalid 与 `aria-invalid`。
- **Field / Fieldset / Form**：`ToneFieldContext` 提供 `controlId`（作为卡片原生 id）、`name`、disabled、invalid、错误消息与描述；`ToneFieldsetContext` 提供组禁用；`ToneFormContext` 提供 `errorFor(name)` 与 `useToneFormValue` 值注册。`required` / `aria-required` / `aria-labelledby` 为 API 对齐而接受（NSH 无 required 状态与隐藏 input）。
- **语言**：`locale` 对 `zh*` 选择中文默认文案（引导、Canvas 名称、状态、按钮），否则英文；未提供时回落到 NSH 当前 `locale()`。文案辅助函数单独导出以便复用。

## API —— ToneSignaturePad

`ToneSignaturePad`（别名 `SignaturePad`，默认导出；props 类型 `ToneSignaturePadProps` / `SignaturePadProps`）：

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `height` | `number` | `176` | Canvas 舞台高度（pt） |
| `strokeWidth` | `number` | `2.2` | 基础线宽（pt），压力会乘以其权重 |
| `placeholder` | `string` | 本地化 | 首次笔画前的引导文案 |
| `showBaseline` | `boolean` | `true` | 显示虚线基线 |
| `disabled` | `boolean` | `false` | 禁用绘制与按钮，透明度降至 0.45 |
| `readOnly` | `boolean` | `false` | NSH 扩展：锁定绘制/按钮但不降透明度 |
| `required` | `boolean` | 取自 field | 为对齐而接受（NSH 无 required 状态） |
| `name` | `string` | field name | 表单取值键与表单错误查找 |
| `error` | `string \| boolean \| null` | — | 错误消息（同时标记 invalid）或 invalid 标志；`false` 清除继承的表单错误消息 |
| `exportInkColor` | `string` | `tone-neutral-950` | 导出 PNG 使用的墨色 |
| `locale` | `string` | NSH 语言 | 引导、按钮、状态与 Canvas 名称语言 |
| `onChange` | `(dataUrl: string \| null) => void` | — | 每次提交笔画、撤销或清空后回调 PNG data URL 或 `null` |
| `invalid` | `boolean` | `false` | NSH 扩展：直接标记 invalid |
| `id` | `string` | field controlId | 卡片根节点的原生 id |
| `aria-label` | `string` | — | 覆盖 Canvas 可访问名称 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 标记 invalid |
| `aria-labelledby` | `string` | — | 为对齐而接受 |
| `aria-describedby` | `string` | — | 附加描述并入 Canvas 描述 |
| `aria-required` | `boolean \| "true" \| "false"` | — | 为对齐而接受 |
| `className` / `class` | `string` | — | field surface 卡片的 class |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到卡片的额外样式 |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | 合并到外层包装的额外样式（NSH 扩展） |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH 拼写的 Canvas 名称覆盖 |
| `accessibilityDescription` | `string \| null` | — | 额外读屏描述 |
| `testID` | `string` | — | 卡片根 test id；后缀见下 |

```tsx
import { signal } from "nsh";
import { ToneForm, ToneSignaturePad, ToneButton } from "nsh-tone";

function WaiverForm() {
  const hasSignature = signal(false);
  return (
    <ToneForm onSubmit={(e) => console.log("submit", Boolean(e.values.signature))}>
      <ToneSignaturePad
        name="signature"
        height={176}
        locale="en"
        accessibilityLabel="Waiver signature"
        placeholder="Sign here"
        onChange={(url) => hasSignature.set(Boolean(url))}
      />
      <ToneButton type="submit" label="Accept waiver" />
    </ToneForm>
  );
}
```

## testIDs

- `testID` —— field surface 卡片根节点。
- `${testID}-wrap` —— 外层包装 View。
- `${testID}-stage` —— 相对定位舞台容器（高度 = `height`）。
- `${testID}-baseline` —— 虚线基线 View（`showBaseline` 时）。
- `${testID}-guide`、`${testID}-placeholder` —— 引导覆盖层与文案 Text。
- `${testID}-canvas` —— NSH `Canvas`（role `image`）。
- `${testID}-footer`、`-status`、`-status-icon`、`-status-text`、`-hint` —— 底栏与状态/提示槽位。
- `${testID}-actions`、`-undo`、`-undo-glyph`、`-undo-text`、`-clear`、`-clear-glyph`、`-clear-text` —— 操作组与撤销/清空按钮。
- `${testID}-error-collapse`、`${testID}-error`、`${testID}-error-text` —— ToneCollapse 根、alert 行与错误文本。

## look 导出与纯函数

`packages/tone/src/looks/signature-pad.ts` 导出：

- 类型 `SignaturePadPoint`、`SignaturePadStroke`、`SignaturePadStrokeOp`、`SignaturePadLookOptions`。
- 常量：`SIGNATURE_PAD_DEFAULT_HEIGHT`（176）、`SIGNATURE_PAD_DEFAULT_STROKE_WIDTH`（2.2）、`SIGNATURE_PAD_COMPACT_HEIGHT`（110）、`SIGNATURE_PAD_MIN_POINT_DISTANCE`（1.2）、`SIGNATURE_PAD_DEFAULT_PRESSURE`（0.5）、`SIGNATURE_PAD_PRESSURE_BASE`（0.75）、`SIGNATURE_PAD_PRESSURE_SCALE`（0.65）、`SIGNATURE_PAD_MIN_WEIGHT`（0.65）、`SIGNATURE_PAD_MAX_WEIGHT`（1.45）、`SIGNATURE_PAD_DOT_RADIUS_RATIO`（0.55）、`SIGNATURE_PAD_MAX_PIXEL_RATIO`（3）、`SIGNATURE_PAD_BASELINE_INSET`（20）、`SIGNATURE_PAD_BASELINE_BOTTOM`（32）、`SIGNATURE_PAD_BASELINE_BOTTOM_COMPACT`（16）、`SIGNATURE_PAD_GUIDE_BOTTOM`（16）、`SIGNATURE_PAD_GUIDE_BOTTOM_COMPACT`（8）、`SIGNATURE_PAD_FOOTER_PAD_X`（12）、`SIGNATURE_PAD_FOOTER_PAD_Y`（6）、`SIGNATURE_PAD_ACTION_HEIGHT`（28）、`SIGNATURE_PAD_ACTION_HEIGHT_TOUCH`（40）、`SIGNATURE_PAD_ACTION_PAD_X`（8）、`SIGNATURE_PAD_ACTION_GAP`（4）、`SIGNATURE_PAD_ACTION_ICON_SIZE`（13）、`SIGNATURE_PAD_STATUS_ICON_SIZE`（13）、`SIGNATURE_PAD_DISABLED_OPACITY`（0.45）、`SIGNATURE_PAD_HINT_MIN_WIDTH`（320）。
- 纯函数：`resolveSignaturePadHeight`、`resolveSignaturePadStrokeWidth`、`isSignaturePadCompact`、`normalizeSignaturePadPressure`、`signaturePadPressureWeight`、`shouldAppendSignaturePadPoint`、`signaturePadStrokeOps`、`drawSignaturePadStrokes`、`resolveSignaturePadExportScale`、`resolveSignaturePadExportSize`、`resolveSignaturePadPlaceholder`、`resolveSignaturePadCanvasLabel`、`resolveSignaturePadHint`、`resolveSignaturePadStatus`、`resolveSignaturePadUndoLabel`、`resolveSignaturePadClearLabel`、`resolveSignaturePadUndoText`、`resolveSignaturePadClearText`、`signaturePadErrorTextStyle`。
- `signaturePadLook(options?)` 返回 `{ axis, height, strokeWidth, showBaseline, compact, outerStyle, rootStyle, hoverStyle, stageStyle, baselineStyle, guideWrapStyle, guideStyle, canvasStyle, footerStyle, statusWrapStyle, statusIconStyle, statusTextStyle, hintStyle, statusIconTint, actionsStyle, actionStyle(disabled), actionHoverStyle, actionActiveStyle, actionFocusVisibleStyle, actionDisabledStyle, actionContentStyle, actionHitSlop, actionGlyphSize, actionGlyphTint(hovered), actionLabelStyle(hovered, disabled), inkColor, exportInkColor, errorRowStyle, errorTextStyle, errorIconTint, transitionMs }`。

`packages/tone/src/looks/signature-pad-image.ts` 导出：

- 类型 `SignaturePadRgba`、`SignaturePadExportOptions`。
- `parseSignaturePadColor(color, fallback?)` —— 解析 `#rgb`、`#rgba`、`#rrggbb`、`#rrggbbaa`、`rgb()`/`rgba()`（逗号或空格语法、百分比）为 `{ r, g, b, a }`。
- `rasterizeSignaturePadStrokes(strokes, width, height, strokeWidth, inkColor, scale?, fallbackInkColor?)` → `{ width, height, rgba }`。
- `encodeSignaturePadPng(width, height, rgba)` → PNG 字节（stored 块）。
- `encodeSignaturePadBase64(bytes)`、`encodeSignaturePadPngDataUrl(width, height, rgba)`、`exportSignaturePadPng(options)` → `Promise<string | null>`。

## 实测

- 组件测试 `tests/components/signature-pad.test.tsx` 4/4（入口 `tests/components/entries/signature-pad.tsx`，1000×900，`platform: "linux"`）：
  - 辅助：全部常量；高度/线宽规范化；紧凑阈值；压力回落与权重；1.2pt 采样；单点/两点/三点笔画图元与压力线宽；mock 上下文绘制调用（清屏、圆头、圆点填充、二次曲线描边）；导出缩放/尺寸钳制与取整；中英文文案（含撤销/清空名称与文本）；颜色解析（短/长/带 alpha hex、逗号与空格 rgb/rgba、百分比、非法回落）；栅格化圆点颜色/alpha/透明角落、scale 2 尺寸与自定义墨色通道、曲线覆盖；PNG 签名/IHDR/IHDR 数据/IEND CRC `AE426082`/stored zlib 头、解码原始行、非法缓冲抛错、base64 向量、data URL 前缀；异步 `exportSignaturePadPng` 在 scale 2 下的兜底导出与自定义墨色、零宽返回 null。
  - 渲染/状态：field surface token `#ffffffff`/`#8c8c91ff`/16pt 圆角；400×约 218 卡片；Canvas 398×176；基线几何（20pt 内缩、距底 32pt；紧凑 16pt）；隐藏基线；引导文案/居中/14pt `#64646bff`；主卡片提示 `Mouse, touch & stylus` 12pt `#505056ff`（320pt 以下隐藏）；操作按钮 28pt、13pt 图标、未签名时透明度 0.45 且按压被拒；中文按钮文案与名称；Canvas role `image`/名称/描述；invalid 边框 `#ce2d32ff`、alert 行 `Signature is required`、Canvas 描述；表单错误 `Sign the waiver`；disabled 0.45 与 readOnly 1；field 描述合并；紧凑卡片约 138pt 高。
  - 交互：拖动一笔记账 `png:398x176:…:rgb10,10,11`，状态 `Signed · 1 strokes`，引导隐藏、按钮可用；触摸轻点增加圆点笔画（`Signed · 2 strokes`）；撤销重导剩余笔画；清空立即回报 `main:null` 并恢复引导/提示/禁用按钮；`dragAndHold` 保持引导与禁用按钮直到 `drop()` 提交；悬停后按钮文字变为 ink `#09090bff`；紧凑 96pt 导出；中文导出与 `已签名 · 1 笔`；`exportInkColor="#336699"` 产出 `rgb51,102,153`；invalid 仍可绘制；disabled/readOnly 忽略拖动且无回报；表单提交在绘制前 `form:empty`、绘制后 `form:png:…`；PNG 由 stored 块解码验证。
  - 深色：输入 `#121213ff`、边框 `#6d6d73ff`、底栏 `#121213ff`、引导 `#94949bff`、提示 `#b4b4baff`、按钮文字 `#d4d4d8ff`、invalid 边框 `#cb3c41ff`、错误文字 `#ff9592ff`、禁用 0.45、导出墨色仍为 `rgb10,10,11`（neutral-950）。
- 截图：`gallery/src/shots/signature-pad.tsx` 760×616（Web 裁剪 712×565 位于 +24+27，内容底 592，底部留白 24pt；双色已目检：主页签名板以两次共线拖动笔迹命中指针路径、`Signed · 2 strokes`、可用撤销/清空、invalid 错误卡、disabled 卡、zh-CN 语言卡、无基线自定义墨色卡）。`gallery/src/demos/signature-pad.tsx` 交互式签名板（状态行报告 PNG 导出/清空）作为 Mention Input 之后的新卡片加入（新起一行；画廊高度 headless 20136→20475、web 19273→19601；footer y headless 20428 / web 19559）；画廊双色 1100×19601 已重拍并裁切底部目检；`tests/gallery.test.ts` 画廊高度 19601 与 shot 760×616；`scripts/screenshot.ts` EXPECTED 增加 signature-pad light/dark。
- 门禁：look-guard 3/3；`node scripts/tone.mjs audit` 0 违规；strict 门禁 PASS（118/222）。

## 与 Tone 的差异

- **DOM canvas 与隐藏 input**：Tone 在 `div` 中渲染原生 `<canvas>`，并用隐藏的 `<input type="hidden" name value required>` 参与原生表单，以 `getBoundingClientRect()` + `clientX/Y` 换算绘制坐标。NSH 直接绘制到原生 `Canvas`；响应者事件的 `locationX/Y` 已相对 Canvas；表单值通过 `useToneFormValue` 注册（无隐藏 input、无 `data-*` 属性、无 `forwardRef`、不展开 DOM 属性）。
- **观察者与重绘**：Tone 在 React effect 中通过 `ResizeObserver` 与 `MutationObserver` 手动调用 `redraw()`；NSH 的 `Canvas` draw 回调在笔画、尺寸、token 或线宽变化时响应式重新录制，无需观察者。
- **导出**：Tone 同步调用 `canvas.toDataURL("image/png")` 并把 `devicePixelRatio` 钳制到 3。NSH 在平台支持时使用原生 `OffscreenCanvas`（`convertToBlob({ type: "image/png", scale })`）后读取 `Blob.arrayBuffer()` 并 base64 编码；headless 测试运行时及不渲染离屏画布的平台退回到纯 JS 栅格化（并集覆盖抗锯齿、胶囊线段）与 stored deflate PNG 编码器。两条路径像素尺寸一致（`max(1, round(size × scale))`）。因此 `onChange` 是异步的；运行计数器丢弃过期导出，失败时回报 `null`。JS 兜底只解析 `#rgb/#rgba/#rrggbb/#rrggbbaa` 与 `rgb()`/`rgba()`；原生路径接受任意 CSS 颜色 token。
- **指针 vs 响应者**：Tone 使用 `onPointerDown/Move/Up/Cancel` + `setPointerCapture`；NSH 使用响应者系统（`onStartShouldSetResponder`、`onResponderGrant`、`onResponderMove`、`onResponderRelease`、`onResponderTerminate`、`onResponderTerminationRequest={() => false}`）。压力同样回落到 0.5；两者都不消费合并采样（Tone 也只读取 pointer event 单点）。
- **签名/提交状态**：两者都在笔画结束前保持引导与禁用控制：NSH 在 `emitChange` 中提交笔数，对应 Tone 在 `emitChange` 中更新 React `signed` 状态（而非 pointer down 时）。
- **图标**：Tone 从 `lucide-react` 引入 `Undo2` 与 `Eraser`；NSH Tone 的 41 图标子集不含它们，因此两个操作图标是 13pt 的本地 `Path2D` Lucide 线条绘制（1.5pt 绝对线宽、圆头圆角）。状态对勾使用 `ToneIcon name="check"`。
- **按钮**：Tone 使用原生 `<button>` 加 `tone-focus tone-pressable`；NSH 使用 `nsh/base` `Button` 配 look 样式、44pt 触控 hit-slop，以及通过信号实现的悬停/按下着色。触控高度与 Tone 一样为 40pt，另加 2pt hit-slop 达到 44pt 触控目标下限。
- **提示容器查询**：Tone 在底栏提示上使用 `hidden @[320px]:inline`；NSH 通过 Canvas 布局宽度测量，仅当达到 320pt 时显示提示（`SIGNATURE_PAD_HINT_MIN_WIDTH`）。
- **invalid / disabled**：Tone 在根 div 上设置 `aria-invalid` / `data-disabled` 并依赖 CSS；NSH 将 invalid 映射为卡片 danger 边框与 `role="alert"` 行，增加 `invalid`、`readOnly`、`accessibility*`、`wrapperStyle` 与 `testID` 后缀，且不在无 role 的卡片根上暴露 invalid 状态（NSH 需要 role 才能显示状态）。`readOnly` 是 NSH 扩展：锁定绘制与按钮但不降透明度。
- **错误行**：Tone 用 React presence 渲染 `ToneFieldInlineError`；NSH 用 `ToneCollapse`（`unmountOnExit`）渲染相同的 13pt medium `danger-ink` alert 行并在退出期间保留最后消息。`error`、`false` 抑制、表单错误优先级与 `hasError` 合并显式错误/表单错误/field invalid/`aria-invalid` 均与 Tone 一致。
- **语言来源**：Tone 的 `useToneLocale` 由 `locale` 属性回落到 NSH `locale()` 取代；`zh*` 判断使用共享 `isChineseLocale` 辅助。
