---
title: File Dropzone
description: "ToneFileDropzone — Tone UI's file dropzone on NSH onFileDrop/onFileDragEnter/onFileDragLeave, Picker.pickFiles and looks/file-dropzone.ts: dashed drop surface (22pt corners, accent-soft fill and accent edge + 1.01 scale while dragging, danger edge when invalid, 45% disabled), 36pt upload badge, derived hint, click/Enter/Space picker with accept/maxSizeBytes/maxFiles/multiple validation and rejection message, controlled upload queue (queued/uploading/done/error + preview/kind/status badge, progress rail, error line, retry/remove buttons), English/Chinese copy and dark theme; all colours from tone-* tokens."
order: 70
group: form
---

# File Dropzone

`ToneFileDropzone` is Tone's drag-and-drop upload zone and upload queue. The
dashed drop surface (`tone-bg-card` fill, 1.5pt dashed `tone-border-strong`
edge, 22pt xl continuous corners, 20/16pt padding) centers a 36pt upload badge,
a 14pt/500 title and one hint line; while files are dragged over it, it swaps
to the `tone-control-accent` edge + `tone-accent-soft` fill and scales 1.01;
invalid (`error` / `aria-invalid`) draws the `tone-danger` edge; disabled dims
to 45% and stops accepting drops. Clicking or pressing Enter / Space opens the
system file picker (`Picker.pickFiles`); OS drags arrive through NSH
`onFileDrop`, with local `file:` URLs contributing their name, MIME type and
size (`fs/promises.stat`) to validation. Files refused by `accept`,
`maxSizeBytes`, `maxFiles` or `multiple` are reported through `onReject` and an
inline `role="alert"` row; accepted files call `onFilesSelected`, `onAddFiles`
and `onFiles`. The caller owns `files`; the queue renders queued / uploading /
done / error entries with a preview or 28pt kind/status badge, name + tabular
meta, progress rail, error line, and retry (error) and remove buttons (21pt
pointer / 33pt touch), with all copy and reader names in English or Chinese
according to `locale`.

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

## Types

```ts
type ToneUploadFileStatus = "queued" | "uploading" | "done" | "error";

interface ToneUploadFile {
  id: string;
  name: string;
  size: string;            // display text when done / size unknown, e.g. "18 KB"
  progress: number;        // 0–100 (without status: >=100 done, >0 uploading)
  status?: ToneUploadFileStatus;
  error?: string;          // failure reason (error line + implied error status)
  previewUrl?: string | ImageAsset; // when set, shows a 32×32 preview image
}

// A file delivered by the picker or a drop (same shape as NSH PickedFile)
interface ToneSelectedFile {
  file: File | null;       // null when bytes were not read (e.g. over the limit)
  name: string;
  type: string;            // MIME type; "" or application/octet-stream when unknown
  size: number;            // bytes
  status: "read" | "tooLarge";
}

interface ToneRejectedFile {
  file: ToneSelectedFile;
  reason: "accept" | "maxSize" | "maxFiles";
}
```

Aliases: `FileDropzone`, `FileDropzoneProps`, `UploadFile`, `UploadFileStatus`,
`RejectedFile`, `SelectedFile`; `ToneFileDropzone` is also the default export.

## API — ToneFileDropzone

| Prop | Type | Default | Description |
|---|---|---|---|
| `files` | `Live<ReadonlyArray<ToneUploadFile>>` | required | The queue owned by the caller (fully controlled) |
| `onAddFiles` | `(names: string[]) => void` | — | Accepted file names (called after `onFilesSelected`) |
| `onFiles` | `(names: string[]) => void` | — | Same names (Tone's second name callback) |
| `onFilesSelected` | `(files: ToneSelectedFile[]) => void` | — | Accepted file objects (called before `onAddFiles` / `onFiles`) |
| `onReject` | `(rejected: ToneRejectedFile[]) => void` | — | Files refused by `accept` / `maxSizeBytes` / `maxFiles` with reasons |
| `onRemoveFile` | `(id: string) => void` | required | A row's remove button (the caller filters `files`) |
| `onRetryFile` | `(id: string) => void` | — | A failed row's retry button (shown only when `status="error"` and provided) |
| `accept` | `Live<string \| undefined>` | — | Comma-separated extension / MIME rules, e.g. `".png,image/*,application/pdf"`; case-insensitive; `*` and `*/*` accept any |
| `maxSizeBytes` | `Live<number \| undefined>` | — | Per-file byte ceiling; larger files are rejected (`maxSize`) and the picker gets `maxSize` |
| `maxFiles` | `Live<number \| undefined>` | — | Maximum entries in `files`; remaining slots `max(0, maxFiles - files.length)`; excess files rejected (`maxFiles`) |
| `multiple` | `Live<boolean \| undefined>` | `true` | Allow several files at once; `false` keeps only the first valid file |
| `disabled` | `Live<boolean \| undefined>` | `false` | Disables the surface and queue buttons (45% opacity, not focusable, ignores presses, not a drop destination) |
| `error` | `Live<string \| boolean \| null \| undefined>` | — | Non-empty string → danger edge + `role="alert"` row; any truthy value (incl. `true`) → danger edge only; `false` / `null` no external error |
| `id` | `string` | — | Surface `nativeID`; the error row is `${id}-err` |
| `name` | `string` | — | Accepted for Tone API parity (NSH has no hidden form inputs) |
| `hint` | `Live<string \| undefined>` | — | Custom hint; when omitted derived from `accept` / `maxSizeBytes` / `maxFiles` (only `undefined` derives; an empty string is kept) |
| `locale` | `Live<string \| undefined>` | `"en"` | Language of the title, placeholders, hint, status meta, rejection messages and reader names (`zh*` → Chinese) |
| `accessibilityLabel` / `aria-label` | `string \| null` | — | Surface reader name (otherwise composed from the title + hint texts) |
| `accessibilityHint` | `string \| null` | — | Surface reader hint |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Danger-edge alias (no message) |
| `aria-describedby` | `string \| null` | — | Becomes the surface `accessibilityDescription` when there is no error message |
| `aria-labelledby` | `string \| null` | — | Accepted for Tone API parity (NSH has no DOM id association) |
| `class` / `className` | `string` | — | Root column classes (`className` wins) |
| `style` | `Live<ViewStyle \| undefined>` | — | Merged over the root column style |
| `testID` | `string` | — | Root test ID; surface `-zone`, error row `-error` (text `-error-text`), queue `-list`, items `-item-${safeId(file.id)}` (derived `-icon` / `-preview` / `-name` / `-meta` / `-progress` / `-error-text` / `-retry` / `-remove`; non-alphanumerics become `_`) |

## Look and helper exports (`looks/file-dropzone.ts`, also from the root entry)

- `FileDropzoneLookOptions` (`dragging?`, `invalid?`, `disabled?`, `style?`) and
  `fileDropzoneLook(options)`:
  - `rootStyle`: full-width column, gap 10, minWidth 0.
  - `zoneStyle`: centered column, gap 6, paddingH 16 / paddingV 20, 1.5pt dashed
    (`borderStyle: "dashed"`), `radii.xl` 22 corners + `borderCurve: "continuous"`;
    edge `dragging` → `tone-control-accent`, else `invalid` → `tone-danger`, else
    `tone-border-strong`; fill `dragging` → `tone-accent-soft`, else `tone-bg-card`;
    `scale` 1.01 while dragging unless motion is reduced, else 1; 160ms out
    transition on `border-color, background-color, box-shadow, transform`; merges `style`.
  - `focusVisibleStyle`: `focusRing()` (Tone's three-layer keyboard focus halo).
  - `disabledStyle`: `opacity: 0.45`.
  - `iconBadgeStyle`: 36×36, centered, 10pt corners, 1pt `tone-border` edge,
    `tone-bg-surface` fill.
  - `zoneTitleStyle`: `text.caption` 14pt/500, line height `14 × leadingBody`
    (22.68), `tone-ink`, centered; `zoneHintStyle`: `text.sm` 13pt/400, line height
    21.06, `tone-ink-muted`, centered.
  - `errorRowStyle`: row, centered, gap 6; `errorTextStyle`: 13pt/500, line height
    21.06, `tone-danger-ink`, shrinkable.
  - `listStyle`: column, gap 6, full width; `itemStyle(error?)`: row, centered, gap
    10, `radii.lg` 16 corners + continuous, 1pt edge (error `tone-danger-border`,
    else `tone-border`), `tone-bg-surface` fill, padding 12/8, full width.
  - `previewStyle`: 32×32, `radii.sm` 6 corners, 1pt `tone-border` edge,
    `tone-bg-subtle` fill, `objectFit: "cover"`, clipped, not shrinking;
    `fileIconStyle`: 28×28, centered, 6 corners, 1pt `tone-border` edge,
    `tone-bg-subtle` fill.
  - `bodyStyle`: grow/shrink 1, basis 0, minWidth 0, gap 4; `topRowStyle`: row,
    centered, gap 8; `nameStyle`: 13pt/500, line height 21.06, `tone-ink`, single
    line (grow/shrink/basis 0); `metaStyle`: 13pt, line height 21.06,
    `tone-ink-muted`, tabular, not shrinking, single line; `fileErrorTextStyle`:
    13pt/400, line height 21.06, `tone-danger-ink`, single line.
  - `actionsStyle`: row, centered, gap 4, not shrinking; `actionButtonStyle`:
    centered, padding 4 (touch 10), `radii.sm` 6 corners, transparent;
    `actionHoverStyle`: `tone-bg-hover` fill; `actionDisabledStyle`: opacity 0.45;
    `actionFocusVisibleStyle`: `focusRing()`.
  - `fileKindTint(fileName)`: Tone file-kind ink by extension (react/typescript/data
    info ink, js/json warning ink, style ai ink, markup accent ink, markdown
    secondary ink, config/lock/generic muted ink, shell ink, code/archive secondary
    ink, image success ink, pdf danger ink).
- Pure helpers: `fileKindOf(fileName)` (the same extension classification as Tone's
  `ToneFileIcon`), `fileKindTint(fileName)`, `fileMatchesAccept(name, type, accept?)`,
  `formatFileSize(bytes)` (≥1MB one-decimal MB, ≥1024 rounded KB, else B),
  `formatAcceptLabel(accept, zh)`, `DropzoneHintOptions`, `resolveDropzoneHint(options)`,
  `pickFiltersForAccept(accept, zh)` (maps `accept` to `Picker.pickFiles` `filters`:
  `.ext` takes the extension; `image/*`, `video/*`, `audio/*`, `application/pdf`,
  `text/plain`, `text/csv`, `text/markdown`, `application/json` map to common
  extensions; `*`, `*/*` or an unknown rule returns `undefined` so the picker offers
  any file and validation rejects).

## Behaviour and measurements

- **Light surface and queue**: at 420 wide the surface is 420×134 (x=20, y=20) with
  `#ffffffff` fill, `#d4d4d8ff` edge and `[22,22,22,22]` corners; the 1.5pt dashed
  edge is reported as `[1,1,1,1]` in headless `viewStyle`. The queue (`-list`) is 420
  wide and 225 tall (4 items + 3×6 gaps on pointer): done row 46 tall (y=350),
  uploading 47 (y=402, with the 4pt progress rail), done with 32×32 preview 50
  (y=455), failed 64 (y=511, with the error line). On touch the buttons' 10pt padding
  makes rows 51 / 64 tall (gallery list measured 235). Items use `#ffffffff` fill,
  `#e8e8ebff` edge, `[16,16,16,16]` corners and a 1pt edge; the failed row draws
  `#f4d1d2ff`. The kind/status badge is 28×28 (x=33, y=359) with `#fafafaff` fill,
  `#e8e8ebff` edge and 6 corners; the preview is 32×32 (x=33, y=464) with
  `#fafafaff` fill, `#e8e8ebff` edge and 6 corners.
- **Typography**: file name 13pt/500, line height 21.06, `#09090bff`; hint and meta
  13pt/400, line height 21.06, `#505056ff`; alert row text 13pt/500, line height
  21.06, `#bf2328ff`; per-row error text 13pt/400, line height 21.06, `#bf2328ff`.
  Meta reads `${progress}%` while uploading, `Queued` / `等待中` when queued,
  `Failed` / `失败` on error and `file.size` when done.
- **Derived hints**: default `Any file type supported` / `支持任意格式文件`; main
  example `JSON / MD / PNG / CSV · max 5 MB · up to 6 files`; picker example
  `PNG / JPG / Images · max 2 MB · up to 2 files`; Chinese
  `图片 / PDF · 最大 2 MB · 最多 2 个`; a custom `hint` is shown verbatim.
- **Callbacks**: the failed row's retry button is named `Retry broken.csv` (zh
  `重试 报告.pdf`); pressing it makes the parent switch the row to `uploading` 40%
  (`25%` in zh), meta becomes `40%` / `25%`, the error line disappears and a progress
  bar appears (2 progressbars). The remove button is `Remove tokens.json` (zh
  `移除 封面.png`); pressing it removes the row and calls the callback. Pointer
  actions are 21×21 (x=381 / 406, gap 4) with 6 corners; touch padding 10 makes
  them 33×33.
- **Keyboard and focus**: the `role="button"` surface is reachable with Tab and
  shows a three-layer `boxShadow` on keyboard focus: spread 2 `#ffffffff`, spread 4
  `#09090bff`, spread 6 `#09090b2e`; Enter and Space each call `Picker.pickFiles`
  once (NSH's native role=button activation), and the picked file updates the queue.
- **Picker and validation**: `fd-pick`'s `accept=".png,.jpg,image/*"` reaches the
  picker as `filters: [{ name: "Supported files", extensions:
  ["png","jpg","jpeg","gif","webp","heic","heif","svg","bmp","tif","tiff","avif"] }]`,
  `maxSize: 2097152`, `multiple: true` (`fd-focus` without `accept` gets
  `filters: []`, `maxSize: 536870912`). Picking `notes.txt` → `onReject`
  `accept:notes.txt`, alert `Unsupported file type: notes.txt`, surface edge
  `#ce2d32ff`, no row added. Picking `cover.png` (2048 B) → `onFilesSelected` →
  `onAddFiles` → `onFiles` in order: `selected cover.png:2048:image/png:read`,
  `added cover.png`, `files cover.png`; the alert clears, the edge returns to
  `#d4d4d8ff` and the row shows `cover.png` / `2 KB`. `huge.png` (2 MB + 1) →
  `maxSize:huge.png`, alert `huge.png exceeds 2 MB`. With one row already present,
  picking `a.png` + `b.png` (`maxFiles=2`) adds `a.png` (`1 KB`) and rejects
  `b.png` as `maxFiles:b.png` with `Maximum 2 files allowed`. Cancelling (handler
  returns null) changes nothing.
- **Native drops**: `app.dropFiles("id:fd-drop-zone", ["file:///tmp/shot%201.png",
  workstreams.tsv])` decodes `shot 1.png` (missing path → size 0) and
  `workstreams.tsv` (`fs/promises.stat` → 6143 B), with MIME `image/png` and
  `text/tab-separated-values`; the log reads `selected shot
  1.png:0:image/png:read+workstreams.tsv:6143:text/tab-separated-values:read | added
  shot 1.png+workstreams.tsv`. Dropping `notes.pdf` → `accept:notes.pdf`,
  `Unsupported file type: notes.pdf`, danger edge; dropping `extra.png` clears the
  error and fills the third slot; `last.png` → `maxFiles:last.png`,
  `Maximum 3 files allowed`. With `maxSizeBytes=5000`, `workstreams.tsv` →
  `maxSize:workstreams.tsv`, `workstreams.tsv exceeds 5 KB`; `small.tsv` clears it
  and shows a 0 B row. With `multiple={false}`, dropping `one.txt` + `two.txt`
  accepts only `one.txt`. Dropping only `https://example.com/cat.png` is ignored;
  a disabled surface is not a drop destination (`dropFiles` reports `no view ...
  listens to onFileDrop`).
- **Invalid, disabled and dragging look**: `error="Please add at least one file"` →
  edge `#ce2d32ff`, fill `#ffffffff`, error row 420×21 `role="alert"` named by the
  message, surface description is the message, exactly one alert on the page;
  `error={true}` + `aria-label="Drop targets"` + `aria-describedby="Upload limits
  apply"` → danger edge only, no alert row, name `Drop targets`, description
  `Upload limits apply`. Disabled → `#ffffffff` fill, `#d4d4d8ff` edge, opacity
  ≈ 0.45, `enabled=false`, reader `disabled=true`; pressing the surface or queue
  buttons throws the disabled error. `fileDropzoneLook({ dragging: true })` → fill
  `#f4f4f5ff`, edge `#09090bff`; with `invalid` too, dragging still wins.
- **Dark tokens**: surface `#171719ff` fill with `#3f3f44ff` edge; error /
  `aria-invalid` edge `#cb3c41ff` on `#171719ff`; queue items `#171719ff` fill with
  `#262629ff` edge, failed items `#e5484d57` edge; preview and badge `#121213ff`
  fill with `#262629ff` edge; disabled `#171719ff` fill, `#3f3f44ff` edge, opacity
  ≈ 0.45; dragging `#fafafa1a` fill with `#fafafaff` edge; error text `#ff9592ff`;
  hint/meta `#b4b4baff`; file name `#fafafaff`; focus halo spread 2 `#0a0a0bff`,
  spread 4 `#fafafaff`, spread 6 `#fafafa38`.

## Differences from Tone

- **Click-to-browse uses `Picker.pickFiles`**: Tone renders a hidden `<input
  type="file">` and calls `input.click()`; NSH has no such DOM flow, so a click or
  Enter/Space calls `Picker.pickFiles({ multiple, filters, maxSize })` and maps the
  result to `ToneSelectedFile` (the `PickedFile` shape). `name` is accepted for
  parity only; no hidden input is rendered. `accept` is passed as `filters` only
  when it translates exactly to extensions; otherwise the picker offers any file
  and validation rejects.
- **Native file drops**: Tone uses react-dropzone's HTML5 events; NSH listens to
  `onFileDrop` (local `file:` URLs + `mimeTypes`, Web drops with `File` objects) and
  `onFileDragEnter` / `onFileDragLeave` for the dragging state. Local paths carry no
  `File.size`, so sizes are filled asynchronously with `fs/promises.stat` (missing
  paths fall back to 0). Drops containing only `http(s)` links are ignored (Tone's
  react-dropzone also delivers files only). A disabled view registers no file-drop
  listener in NSH, so a disabled zone is not a drop destination.
- **No ToneFieldContext / form error inheritance**: Tone inherits name, disabled,
  invalid, label/describedby and errors from `ToneFieldContext` /
  `useToneFormError`; NSH does not have a field context yet, so every state is an
  explicit prop.
- **No spring scale or list choreography**: Tone scales the surface to 1.01 with
  `TONE_SPRING_SNAPPY` while dragging and animates the queue with
  `ToneAnimatedList` / `ToneAnimatedItem` (`popLayout`: scale 0.98 + 6pt rise in,
  0.98 out and layout animation); NSH drives the 1.01 scale with a 160ms out
  transition (1 under reduced motion) and mounts/unmounts rows immediately with no
  enter, exit or reorder animation.
- **No error collapse animation or last-message latch**: Tone wraps the alert in
  `ToneCollapse` with `lastErrorRef` to animate and keep the message while
  collapsing; NSH renders the `role="alert"` row directly from the current error
  (external error first, else the latest rejection message, cleared by the next
  validation with no rejections) and removes it at once. `error === true` marks the
  zone invalid without a message, matching Tone.
- **ARIA mapping**: Tone writes `aria-labelledby` / `aria-describedby` as DOM
  attributes and appends the error id to `aria-describedby`; NSH has no DOM id
  association, so `aria-label` / `accessibilityLabel` become the surface reader
  name, `aria-describedby` becomes `accessibilityDescription` when there is no
  error message, and `aria-labelledby` is accepted only; `accessibilityHint` is
  added. The error row's `nativeID` is `${id ?? testID ?? "tone-file-dropzone"}-err`;
  the surface's `nativeID` is `id` (Tone puts `id` on the hidden input).
- **Keyboard activation**: Tone's surface is a `div role="button" tabIndex=0` that
  focuses but does not activate on Enter/Space by itself; NSH activates `role="button"`
  + `onPress` on Enter/Space in the core (tests verify exactly one picker request per
  key).
- **File-kind glyphs**: Tone's `ToneFileIcon` draws 16 dedicated 16px SVG glyphs by
  extension; NSH's bundled subset has none of them, so all use `file-text` 16pt
  tinted with the same Tone kind palette (`fileKindTint` keeps the classification and
  colours). Retry uses `refresh-cw` (no `RotateCcw` in the subset); status glyphs
  `circle-alert` / `circle-check` / `clock` and the `upload` badge match Tone. The
  upload icon has no hover spring animation.
- **`onFilesSelected` payload**: Tone passes DOM `File[]`; NSH passes
  `ToneSelectedFile[]` (`file`, `name`, `type`, `size`, `status`) ready for name and
  size mapping; `previewUrl` additionally accepts an NSH `ImageAsset`.
- **Border width reporting**: the 1.5pt dashed edge requested by Tone is reported
  as 1pt border widths by headless `viewStyle`.
- **NSH extras**: `files`, `accept`, `maxSizeBytes`, `maxFiles`, `multiple`,
  `disabled`, `error`, `hint`, `locale` and `style` accept `Live`; added
  `accessibilityLabel`, `accessibilityHint`, `class` / `className`, `testID` with
  derived child test IDs, `ToneSelectedFile` / `SelectedFile` types and a default
  export.
