---
title: File Dropzone 文件拖拽上传
description: ToneFileDropzone — Tone UI 文件拖拽上传区，基于 NSH onFileDrop/onFileDragEnter/onFileDragLeave、Picker.pickFiles 与 looks/file-dropzone.ts：虚线拖拽面（22pt 圆角、拖入 accent-soft 填充与 accent 边 + 1.01 缩放、无效 danger 边、禁用 45%）、36pt 上传徽标、自动 hint、点击/Enter/Space 选择文件（accept/maxSizeBytes/maxFiles/multiple 校验与拒收公告）、可控上传队列（排队/上传中/完成/失败 + 预览/类型/状态徽标、进度条、错误行、重试/移除按钮）、中英文案与深色；全部颜色来自 tone-* token。
order: 70
group: form
---

# File Dropzone 文件拖拽上传

`ToneFileDropzone` 是 Tone 的拖拽上传区与上传队列。虚线拖拽面（`tone-bg-card` 填充、1.5pt 虚线
`tone-border-strong` 边、22pt xl 连续圆角、20/16pt 内边距）居中排列 36pt 上传徽标、
14pt/500 标题与一行提示；文件拖入时切换为 `tone-control-accent` 边 + `tone-accent-soft` 底与
1.01 缩放，无效（`error` / `aria-invalid`）画 `tone-danger` 边，禁用时整体 45% 不透明度且不再
接收拖放。点击或按 Enter / Space 用系统文件选择器（`Picker.pickFiles`）选文件；操作系统拖入通过
NSH `onFileDrop` 到达，本地 `file:` URL 的文件名、MIME 与大小（`fs/promises.stat`）都交给校验。
`accept`、`maxSizeBytes`、`maxFiles`、`multiple` 校验拒绝的文件经 `onReject` 与内联
`role="alert"` 错误行反馈；通过的调用 `onFilesSelected`、`onAddFiles`、`onFiles`。`files`
队列完全由调用方控制，呈现排队 / 上传中 / 完成 / 失败四种状态：预览图或文件类型/状态徽标（28pt）、
名称 + 等宽 meta、上传进度轨、错误行、失败重试与移除按钮（21pt 指针 / 33pt 触控），界面与读屏
名称按 `locale` 切换英文 / 中文。

```tsx
import { signal } from "nsh";
import { ToneFileDropzone, type ToneUploadFile } from "nsh-tone";

function Uploads() {
  const files = signal<ToneUploadFile[]>([
    { id: "1", name: "tokens.json", size: "18 KB", progress: 100 },
  ]);
  return (
    <ToneFileDropzone
      files={files()}
      accept=".json,.png,image/*"
      maxSizeBytes={5 * 1024 * 1024}
      maxFiles={6}
      onFilesSelected={(picked) =>
        files.update((prev) => [
          ...prev,
          ...picked.map((f, i) => ({
            id: `u-${prev.length + i}`,
            name: f.name,
            size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
            progress: 100,
            status: "done" as const,
          })),
        ])
      }
      onRemoveFile={(id) => files.set(files().filter((f) => f.id !== id))}
    />
  );
}
```

## 类型

```ts
type ToneUploadFileStatus = "queued" | "uploading" | "done" | "error";

interface ToneUploadFile {
  id: string;
  name: string;
  size: string;            // 完成/未知时的显示文本，如 "18 KB"
  progress: number;        // 0–100（未给 status 时决定状态：>=100 done、>0 uploading）
  status?: ToneUploadFileStatus;
  error?: string;          // 失败原因（错误行 + 自动判为 error）
  previewUrl?: string | ImageAsset; // 有则显示 32×32 预览图
}

// 选择器/拖放交付的文件（与 NSH PickedFile 同形）
interface ToneSelectedFile {
  file: File | null;       // 字节未读取时为 null（如超过上限）
  name: string;
  type: string;            // MIME 类型，未知为 "" 或 application/octet-stream
  size: number;            // 字节数
  status: "read" | "tooLarge";
}

interface ToneRejectedFile {
  file: ToneSelectedFile;
  reason: "accept" | "maxSize" | "maxFiles";
}
```

别名：`FileDropzone`、`FileDropzoneProps`、`UploadFile`、`UploadFileStatus`、
`RejectedFile`、`SelectedFile`；`ToneFileDropzone` 同时是默认导出。

## API — ToneFileDropzone

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `files` | `Live<ReadonlyArray<ToneUploadFile>>` | 必填 | 调用方持有的队列（虚拟化受控组件） |
| `onAddFiles` | `(names: string[]) => void` | — | 被接受文件的名称（在 `onFilesSelected` 之后调用） |
| `onFiles` | `(names: string[]) => void` | — | 同上（Tone 的第二个名称回调） |
| `onFilesSelected` | `(files: ToneSelectedFile[]) => void` | — | 被接受的文件对象（先于 `onAddFiles` / `onFiles` 调用） |
| `onReject` | `(rejected: ToneRejectedFile[]) => void` | — | 被 `accept` / `maxSizeBytes` / `maxFiles` 拒绝的文件与原因 |
| `onRemoveFile` | `(id: string) => void` | 必填 | 点击某行移除按钮（调用方负责从 `files` 删除） |
| `onRetryFile` | `(id: string) => void` | — | 失败行的重试按钮（仅 `error` 状态且提供时显示） |
| `accept` | `Live<string \| undefined>` | — | 允许的后缀 / MIME 规则列表，逗号分隔，如 `".png,image/*,application/pdf"`；不区分大小写；`*` 与 `*/*` 接受任意 |
| `maxSizeBytes` | `Live<number \| undefined>` | — | 单文件字节上限；超过即拒收（`maxSize`）并传入选择器 `maxSize` |
| `maxFiles` | `Live<number \| undefined>` | — | `files` 最大条目数；剩余槽位 `max(0, maxFiles - files.length)`，超出拒收（`maxFiles`） |
| `multiple` | `Live<boolean \| undefined>` | `true` | 是否允许多个文件；`false` 时只保留第一个有效文件 |
| `disabled` | `Live<boolean \| undefined>` | `false` | 禁用拖拽面与队列按钮（45% 不透明度、不可聚焦、忽略点击、非拖放目标） |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | 非空字符串 → 危险边 + `role="alert"` 错误行；任意真值（含 `true`）→ 仅危险边；`false` / `null` 无外部错误 |
| `id` | `string` | — | 拖拽面 `nativeID`；错误行 `nativeID` 为 `${id}-err` |
| `name` | `string` | — | 仅接受以对齐 Tone API（NSH 无隐藏表单输入） |
| `hint` | `Live<string \| undefined>` | — | 自定义提示文案；未给时由 `accept` / `maxSizeBytes` / `maxFiles` 自动拼接（`undefined` 才自动，空字符串保留） |
| `locale` | `Live<string \| undefined>` | `"en"` | 标题、占位、提示、状态 meta、拒绝消息、公告与按钮读屏名（`zh*` → 中文） |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | 拖拽面读屏名称（否则由内部标题+提示文本合成） |
| `accessibilityHint` | `string \| null` | — | 拖拽面读屏提示 |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | 危险边别名（不产生错误文案） |
| `aria-describedby` | `string \| null` | — | 无错误文案时成为拖拽面 `accessibilityDescription` |
| `aria-labelledby` | `string \| null` | — | 仅接受以对齐 Tone API（NSH 无 DOM id 关联） |
| `class` / `className` | `string` | — | 根列类名（`className` 优先） |
| `style` | `Live<ViewStyle \| undefined>` | — | 合并到根列样式 |
| `testID` | `string` | — | 根 testID；拖拽面 `-zone`、错误行 `-error`（文本 `-error-text`）、队列 `-list`、条目 `-item-${safeId(file.id)}`（派生 `-icon` / `-preview` / `-name` / `-meta` / `-progress` / `-error-text` / `-retry` / `-remove`；非字母数字转 `_`） |

## Look 与工具导出（`looks/file-dropzone.ts`，同时从根入口导出）

- `FileDropzoneLookOptions`（`dragging?`、`invalid?`、`disabled?`、`style?`）与
  `fileDropzoneLook(options)`：
  - `rootStyle`：满宽列、gap 10、minWidth 0。
  - `zoneStyle`：居中列、gap 6、paddingH 16 / paddingV 20、1.5pt 虚线（`borderStyle:"dashed"`）、
    `radii.xl` 22 圆角 + `borderCurve:"continuous"`；边色 `dragging` → `tone-control-accent`，
    否则 `invalid` → `tone-danger`，否则 `tone-border-strong`；底色 `dragging` →
    `tone-accent-soft`，否则 `tone-bg-card`；`scale` 拖入且非减少动效时 1.01，否则 1；
    160ms out 过渡 `border-color, background-color, box-shadow, transform`；合并 `style`。
  - `focusVisibleStyle`：`focusRing()`（Tone 三层键盘焦点光晕）。
  - `disabledStyle`：`opacity: 0.45`。
  - `iconBadgeStyle`：36×36、居中、10pt 圆角、1pt `tone-border` 边、`tone-bg-surface` 底。
  - `zoneTitleStyle`：`text.caption` 14pt/500、行高 `14 × leadingBody`（22.68）、`tone-ink`、
    居中；`zoneHintStyle`：`text.sm` 13pt/400、行高 21.06、`tone-ink-muted`、居中。
  - `errorRowStyle`：行、居中、gap 6；`errorTextStyle`：13pt/500、行高 21.06、
    `tone-danger-ink`、可收缩。
  - `listStyle`：列、gap 6、满宽；`itemStyle(error?)`：行、居中、gap 10、`radii.lg` 16 圆角
    + continuous、1pt 边（错误 `tone-danger-border`，否则 `tone-border`）、`tone-bg-surface`
    底、padding 12/8、满宽。
  - `previewStyle`：32×32、`radii.sm` 6 圆角、1pt `tone-border` 边、`tone-bg-subtle` 底、
    `objectFit:"cover"`、裁剪、不收缩；`fileIconStyle`：28×28、居中、6 圆角、1pt
    `tone-border` 边、`tone-bg-subtle` 底。
  - `bodyStyle`：grow/shrink 1、basis 0、minWidth 0、gap 4；`topRowStyle`：行、居中、gap 8；
    `nameStyle`：13pt/500、行高 21.06、`tone-ink`、单行（grow/shrink/basis 0）；
    `metaStyle`：13pt、行高 21.06、`tone-ink-muted`、等宽数字、不收缩、单行；
    `fileErrorTextStyle`：13pt/400、行高 21.06、`tone-danger-ink`、单行。
  - `actionsStyle`：行、居中、gap 4、不收缩；`actionButtonStyle`：居中、padding 4（触控 10）、
    `radii.sm` 6 圆角、透明；`actionHoverStyle`：`tone-bg-hover` 底；
    `actionDisabledStyle`：opacity 0.45；`actionFocusVisibleStyle`：`focusRing()`。
  - `fileKindTint(fileName)`：按文件扩展名返回 Tone 文件类型色（react/typescript/data 信息墨、
    js/json 警告墨、style ai 墨、markup accent 墨、markdown 次级墨、config/lock/generic 静默墨、
    shell 主墨、code/archive 次级墨、image 成功墨、pdf 危险墨）。
- 纯函数：`fileKindOf(fileName)`（与 Tone `ToneFileIcon` 相同的扩展名分类）、
  `fileKindTint(fileName)`、`fileMatchesAccept(name, type, accept?)`、`formatFileSize(bytes)`
  （≥1MB 一位小数 MB、≥1024 四舍五入 KB、否则 B）、`formatAcceptLabel(accept, zh)`、
  `DropzoneHintOptions`、`resolveDropzoneHint(options)`、`pickFiltersForAccept(accept, zh)`
  （把 `accept` 映射为 `Picker.pickFiles` 的 `filters`：`.ext` 直接取后缀；`image/*`、`video/*`、
  `audio/*`、`application/pdf`、`text/plain`、`text/csv`、`text/markdown`、`application/json`
  映射到常用后缀；含 `*`、`*/*` 或未知规则时返回 `undefined`，选择器放开任意文件并由校验拒收）。

## 行为与实测

- **浅色拖拽面与队列**：420 宽时拖拽面 420×134（x=20, y=20），背景 `#ffffffff`、边
  `#d4d4d8ff`、圆角 `[22,22,22,22]`；1.5pt 虚线边在 headless `viewStyle` 中报告为
  `[1,1,1,1]`。队列（`-list`）宽 420、高 225（4 项 + 3×6 间距，指针平台）：完成行高 46
  （y=350）、上传中行高 47（y=402，含 4pt 进度轨）、带 32×32 预览的完成行高 50（y=455）、
  失败行高 64（y=511，含错误行）。触控平台按钮 padding 10 使队列行高变为 51 / 64（galleries
  实测列表高 235）。条目背景 `#ffffffff`、边 `#e8e8ebff`、圆角 `[16,16,16,16]`、1pt 边；失败行
  边 `#f4d1d2ff`。类型/状态徽标 28×28（x=33, y=359），`#fafafaff` 底、`#e8e8ebff` 边、6 圆角；
  预览 32×32（x=33, y=464），`#fafafaff` 底、`#e8e8ebff` 边、6 圆角。
- **文字**：文件名 13pt/500、行高 21.06、`#09090bff`；提示与 meta 13pt/400、行高 21.06、
  `#505056ff`；错误行文案 13pt/500、行高 21.06、`#bf2328ff`；队列内错误文案 13pt/400、行高
  21.06、`#bf2328ff`。meta 内容：上传中 `${progress}%`、排队 `Queued`/`等待中`、失败
  `Failed`/`失败`、完成 `file.size`。
- **提示自动拼接**：默认 `Any file type supported` / `支持任意格式文件`；主示例
  `JSON / MD / PNG / CSV · max 5 MB · up to 6 files`；选择示例
  `PNG / JPG / Images · max 2 MB · up to 2 files`；中文 `图片 / PDF · 最大 2 MB · 最多 2 个`；
  自定义 `hint` 原样显示。
- **操作与回调**：失败行重试按钮读屏名 `Retry broken.csv`（zh `重试 报告.pdf`），按压后父级把行
  改为 `uploading` 40%（`25%` zh），meta 变 `40%`、`25%`，错误行消失、进度条出现（2 个
  progressbar）；移除按钮 `Remove tokens.json`（zh `移除 封面.png`），按压后行消失并回调记录。
  指针操作按钮 21×21（x=381 / 406，gap 4）、6 圆角；触控 padding 10 → 33×33。
- **键盘与焦点**：`role="button"` 的拖拽面可由 Tab 聚焦，获得焦点后显示三层 `boxShadow`：
  spread 2 `#ffffffff`、spread 4 `#09090bff`、spread 6 `#09090b2e`；Enter 与 Space 各触发一次
  `Picker.pickFiles`（NSH 原生 role=button 激活），选中文件后 `onFilesSelected` 更新队列。
- **选择器与校验**：`fd-pick` 的 `accept=".png,.jpg,image/*"` 传到选择器为
  `filters: [{ name: "Supported files", extensions: ["png","jpg","jpeg","gif","webp","heic","heif","svg","bmp","tif","tiff","avif"] }]`、
  `maxSize: 2097152`、`multiple: true`（`fd-focus` 无 `accept` 时为 `filters: []`、`maxSize:
  536870912`）。选择 `notes.txt` → `onReject` 记录 `accept:notes.txt`，错误行
  `Unsupported file type: notes.txt`、拖拽面边 `#ce2d32ff`、不新增行。选择 `cover.png`（2048 B）
  → `onFilesSelected` → `onAddFiles` → `onFiles` 顺序记录 `selected cover.png:2048:image/png:read`、
  `added cover.png`、`files cover.png`，错误行清除、边恢复 `#d4d4d8ff`、队列行 `cover.png` / `2 KB`。
  `huge.png`（2 MB + 1）→ `maxSize:huge.png`、错误行 `huge.png exceeds 2 MB`。已有 1 项时选择
  `a.png` + `b.png`（`maxFiles=2`）→ `a.png` 加入（`1 KB`），`b.png` 拒收 `maxFiles:b.png`、
  错误行 `Maximum 2 files allowed`。取消选择（handler 返回 null）不改变任何状态。
- **原生拖放**：`app.dropFiles("id:fd-drop-zone", ["file:///tmp/shot%201.png", workstreams.tsv])`
  → 名称解码为 `shot 1.png`（不存在的路径大小回退 0）与 `workstreams.tsv`（`fs/promises.stat`
  得 6143 B），MIME `image/png` 与 `text/tab-separated-values`；日志
  `selected shot 1.png:0:image/png:read+workstreams.tsv:6143:text/tab-separated-values:read | added shot 1.png+workstreams.tsv`。
  拖入 `notes.pdf` → `accept:notes.pdf`、`Unsupported file type: notes.pdf`、危险边；再拖
  `extra.png` 清除错误并填满第 3 项；拖 `last.png` → `maxFiles:last.png`、`Maximum 3 files allowed`。
  `maxSizeBytes=5000` 时 `workstreams.tsv` → `maxSize:workstreams.tsv`、
  `workstreams.tsv exceeds 5 KB`；再拖 `small.tsv` 清除错误并显示 0 B 行。`multiple={false}` 拖入
  `one.txt` + `two.txt` 仅接受 `one.txt`。仅拖入 `https://example.com/cat.png` 链接被忽略；
  禁用拖拽面不是拖放目标（`dropFiles` 报 `no view ... listens to onFileDrop`）。
- **无效、禁用与拖入样式**：`error="Please add at least one file"` → 边 `#ce2d32ff`、背景
  `#ffffffff`、错误行 420×21 `role="alert"` 名称即文案、拖拽面 description 为文案、全页仅 1 个
  alert；`error={true}` + `aria-label="Drop targets"` + `aria-describedby="Upload limits apply"`
  → 仅危险边、无错误行、名称 `Drop targets`、描述 `Upload limits apply`。禁用 → 背景
  `#ffffffff`、边 `#d4d4d8ff`、opacity ≈ 0.45、`enabled=false`、读屏 `disabled=true`，按压拖拽面
  与队列按钮均抛 disabled 错误。拖入 look `fileDropzoneLook({ dragging: true })` → 底
  `#f4f4f5ff`、边 `#09090bff`；同时 `invalid` 时仍以拖入样式优先。
- **深色 token**：拖拽面底 `#171719ff`、边 `#3f3f44ff`；错误 / `aria-invalid` 边 `#cb3c41ff`、
  底 `#171719ff`；队列条目底 `#171719ff`、边 `#262629ff`，失败条目边 `#e5484d57`；预览与徽标底
  `#121213ff`、边 `#262629ff`；禁用底 `#171719ff`、边 `#3f3f44ff`、opacity ≈ 0.45；拖入底
  `#fafafa1a`、边 `#fafafaff`；错误文案 `#ff9592ff`；提示/meta `#b4b4baff`；文件名
  `#fafafaff`；焦点环 spread 2 `#0a0a0bff`、spread 4 `#fafafaff`、spread 6 `#fafafa38`。

## 与 Tone 的差异

- **点击选择改为 `Picker.pickFiles`**：Tone 渲染隐藏 `<input type="file">` 并在点击时触发
  `input.click()`；NSH 无该 DOM 流程，点击或 Enter/Space 直接调用 `Picker.pickFiles({ multiple,
  filters, maxSize })`，结果映射为 `ToneSelectedFile`（`PickedFile` 同形）；`name` 仅接受对齐，
  不渲染隐藏输入。`accept` 仅在可精确翻译为后缀时传给 `filters`，否则放开选择器由校验拒收。
- **原生文件拖放**：Tone 用 react-dropzone 的 HTML5 事件；NSH 直接监听 `onFileDrop`（本地
  `file:` URL、`mimeTypes`，Web 上附带 `File` 对象）、`onFileDragEnter` / `onFileDragLeave`
  驱动拖入态。本地路径没有 `File.size`，大小由 `fs/promises.stat` 异步补齐（不存在的路径回退 0）；
  仅拖入 `http(s)` 链接时忽略（Tone 的 react-dropzone 也只交付文件）。禁用时 NSH 不注册文件拖放
  监听，因此禁用区不是拖放目标。
- **无 ToneFieldContext / 表单错误继承**：Tone 从 `ToneFieldContext` / `useToneFormError` 继承
  name、disabled、invalid、label/describedby 与错误；NSH 尚无字段上下文，全部为显式属性。
- **无 Spring 缩放与列表进出动画**：Tone 拖入时用 `TONE_SPRING_SNAPPY` 弹簧缩放 1.01，队列
  `ToneAnimatedList` / `ToneAnimatedItem` 用 `popLayout` 弹簧进入、缩放 0.98 + 6pt 上移、退场
  0.98 与布局动画；NSH 以 160ms out 过渡驱动 1.01 缩放（减少动效时保持 1），队列行随 `files`
  立即挂载/卸载，没有进出与重排动画。
- **错误行无折叠动画与末文案锁存**：Tone 用 `ToneCollapse` + `lastErrorRef` 做折叠并保留退出期间
  文案；NSH 直接按当前错误（外部错误优先，否则最近一次拒收消息；下一次无拒收的校验会清空）渲染
  `role="alert"` 行，消失时立即移除。`error === true` 仅危险边不生成文案，与 Tone 一致。
- **ARIA 映射**：Tone 把 `aria-labelledby` / `aria-describedby` 写为 DOM 属性并把错误 id 拼进
  `aria-describedby`；NSH 无 DOM id 关联，`aria-label` / `accessibilityLabel` 成为拖拽面读屏名称，
  `aria-describedby` 在无错误文案时成为 `accessibilityDescription`，`aria-labelledby` 仅接受；
  新增 `accessibilityHint`。错误行 `nativeID` 为 `${id ?? testID ?? "tone-file-dropzone"}-err`，
  拖拽面 `nativeID` 为 `id`（Tone 的 `id` 落在隐藏 input 上）。
- **键盘激活**：Tone 的拖拽面是 `div role="button" tabIndex=0`，只可聚焦而不自带 Enter/Space 激活；
  NSH 的 `role="button"` + `onPress` 由内核在 Enter/Space 时激活（实测每次按键仅开一次选择器）。
- **文件类型图标**：Tone `ToneFileIcon` 按扩展名绘制 16 种 16px 专用 SVG 字形；NSH 图标子集无
  这些字形，统一用 `file-text` 16pt 并以同一套 Tone 类型色着色（`fileKindTint` 保持分类与颜色）；
  重试图标用 `refresh-cw`（子集无 `RotateCcw`），状态图标 `circle-alert` / `circle-check` /
  `clock` 与上传 `upload` 与 Tone 一致。上传图标无悬停弹簧动画。
- **`onFilesSelected` 参数**：Tone 传 DOM `File[]`；NSH 传 `ToneSelectedFile[]`（`file`、`name`、
  `type`、`size`、`status`），可直接用于名称与大小映射；`previewUrl` 额外接受 NSH `ImageAsset`。
- **边框宽度报告**：按 Tone 请求 1.5pt 虚线边，headless `viewStyle` 报告 1pt 边宽。
- **NSH 扩展**：`files`、`accept`、`maxSizeBytes`、`maxFiles`、`multiple`、`disabled`、`error`、
  `hint`、`locale`、`style` 支持 `Live`；新增 `accessibilityLabel`、`accessibilityHint`、
  `class` / `className`、`testID` 及派生子 testID、`ToneSelectedFile` / `SelectedFile` 类型与默认导出。
