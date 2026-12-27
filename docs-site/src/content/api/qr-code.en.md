---
title: QR Code
description: "ToneQrCode — Tone UI's vector QR code (bucket C: TS encoder + Canvas): a zero-dependency ISO/IEC 18004 byte-mode encoder (versions 1–10, ECC L/M/Q/H, Reed–Solomon interleaving, BCH format/version info, eight-mask penalty scoring, capacity check with overflow alert instead of truncation) drawn on an NSH Canvas inside a light-paper frame — rounded/dots/square modules, quiet zone 4 (at least 2), optional center logo badge with an ECC-H cutout of at most 22 % of the matrix, `invertOnDark` for dark paper, caption row, SVG export via `onExport` (or clipboard), localized accessible name and overflow copy."
order: 112
group: core
---

# QR Code

`ToneQrCode` renders a Tone QR code: a zero-dependency ISO/IEC 18004 encoder in TypeScript feeding a Canvas drawing (NSH has no SVG), a paper frame that stays light on dark themes so phone cameras stay reliable, optional logo badge, caption and a compact export button. Payloads beyond version 10 capacity render a localized danger alert and call `onError` instead of silently truncating.

Tone builds the same code as inline SVG with DOM download (`URL.createObjectURL` + anchor click). NSH replaces the SVG with Canvas drawing, and the export button serialises a standalone SVG string handed to `onExport` (or copied to the clipboard when no handler is set).

## Encoding and matrix

- **Payload**: UTF-8 bytes of `value`; an empty string falls back to Tone's site URL (`https://tonenote.chendahuang.com`).
- **Mode / versions**: byte mode (`0100`) only, versions 1–10 (21×21 to 57×57, header length 8 bits for V1–9 and 16 bits for V10). The smallest version whose capacity fits is chosen.
- **Error correction**: `errorCorrectionLevel` L/M/Q/H; default `"M"`, or `"H"` whenever `logo` is set (an explicit level is ignored with a logo; the UI also demonstrates the upgrade in overflow copy).
- **Pipeline**: GF(256) arithmetic with primitive polynomial `0x11d`; Reed–Solomon generator polynomial and parity per block; blocks split by the ISO table and interleaved data-then-EC; finder patterns + separators, timing patterns, alignment patterns at `QR_ALIGN_CENTERS`, dark module at `(n−8, 8)`, BCH(15,5) format bits (`0x5412` mask) written in both copies and BCH(18,6) version blocks for V7+; zigzag data placement with all eight masks (`(r+c)%2`, `r%2`, `c%3`, `(r+c)%3`, `(floor(r/2)+floor(c/3))%2`, `(r*c)%2+(r*c)%3 === 0`, `((r*c)%2+(r*c)%3)%2 === 0`, `((r+c)%2+(r*c)%3)%2 === 0`) scored by the four penalty rules (runs ≥ 5, 2×2 blocks ×3, finder-like `10111010000`/`00001011101` patterns ×40, dark ratio deviation ×10), picking the lowest score.
- **Byte capacities** (`getQrMaxBytes(version, ecc)`):

| ECC | V1 | V2 | V3 | V4 | V5 | V6 | V7 | V8 | V9 | V10 |
|---|---|---|---|---|---|---|---|---|---|---|
| L | 17 | 32 | 53 | 78 | 106 | 134 | 154 | 192 | 230 | 271 |
| M | 14 | 26 | 42 | 62 | 84 | 106 | 122 | 152 | 180 | 213 |
| Q | 11 | 20 | 32 | 46 | 60 | 74 | 86 | 108 | 130 | 151 |
| H | 7 | 14 | 24 | 34 | 44 | 58 | 64 | 84 | 98 | 119 |

- **Overflow**: `encodeQrMatrix` returns `{ ok: false, reason: "overflow", byteLength, maxBytes, ecc }`; the component renders a `role="alert"` panel and invokes `onError(new Error("QR payload (N bytes) exceeds ISO V10-<ecc> limit (M bytes)."))`. The error panel shows the localized title (`Payload exceeds QR limit` / `内容超出二维码容量`) and detail (`N bytes > M bytes max (ECC-X)` / `当前 N 字节，ECC-X 上限 M 字节`) inside a column of width `max(120, min(size, 220))`, 16pt padding, 8pt gap, 6pt inner gap, danger edge/soft fill, 20pt `circle-alert` glyph, 14pt/600 danger-ink title and 12pt tabular muted detail. No frame, caption or export button renders while overflowing.

## Rendering and layout

- **Canvas** (`size × size`, default 168): scales `viewBox = n + 2 × quietZone` into the square. Finder eyes: 6×6 ring at `+0.5` with stroke 1 and radius 1.55 (0 for `"square"`), core 3×3 at `+2` with radius 0.7 (0 for `"square"`). Data modules (dark, non-finder, outside the logo cutout) draw as:
  - `rounded` (default): rounded square inset 0.08, size 0.84, radius 0.28;
  - `dots`: circle radius 0.39 at module center;
  - `square`: 1×1 pixel.
- **Quiet zone**: `quietZone` modules, finite values rounded and clamped to at least 2; default 4.
- **Logo**: `logo` JSX renders in a badge `clamp(24, round(size × 0.2), 64)` pt square, centered over the canvas in a pointer-ignoring overlay, with md corners, 1pt edge, paper fill and `shadowXs`. The canvas skips a centered cutout `[mid − half, mid + half + 1)` with `half = max(2, floor(n × 0.22 / 2))`, and the encoder upgrades to ECC-H so the code stays recoverable.
- **Palette**: by default (`invertOnDark` off) `ink`, `paper` and `border` read the light-scheme tokens (`toneLightColor`), so the frame stays white paper with dark modules in dark mode; `invertOnDark` reads the current scheme (`toneColor`) instead, giving dark paper and light modules in dark mode. Ambient caption and button text still follows the current scheme.
- **Frame**: 12pt padding, `radii.lg` 16pt continuous corners, 1pt edge, paper fill, `shadowXs`; it grows by 26pt on each axis over the canvas (e.g. 168 → 194pt).
- **Root**: centered column, 10pt gap, `flexShrink: 0`, `alignSelf: flex-start`, `userSelect: none`.
- **Caption row**: shown when `caption` or `downloadable` is set; row centered with 8pt gap. Text captions are 13pt muted `Text`; JSX/number captions render inside a plain wrapper. `downloadable` adds the compact export button: 28pt high (40pt on touch with hit slop to 44), 8pt horizontal padding, 4pt gap, `radii.sm` corners, 13pt download glyph and 12pt/500 secondary label; hover paints the `hover` fill with ink glyph/label, press uses the `active` fill at 0.97 scale, keyboard focus draws the double-ring halo.

## Export

Pressing the export button calls `serializeQrCodeSvg` with the matrix, quiet zone, module style, current palette ink/paper and `pixelSize = size`, plus the logo badge box when a logo is present. The resulting standalone SVG string (`viewBox` in module units, `width`/`height` = pixel size, background rect, three finder groups, styled modules outside the cutout, rounded badge rect) and filename (`downloadFilename`, default `"tone-qr.svg"`) are passed to `onExport(svg, filename)`. Without `onExport` the SVG string is written with `Clipboard.writeText`. Arbitrary JSX logos are not embedded in the SVG (the badge placeholder is drawn); Tone clones a live `<svg>` logo from the DOM instead.

## Accessibility and locale

- The Canvas is a single `role="image"` element with `accessible` and `accessibilityLabel` = `accessibilityLabel` / `ariaLabel` / `"aria-label"` or the localized default `QR code for <value>` / `二维码：<value>`; `accessibilityDescription` is forwarded. Root frame and caption row add no competing labels.
- The overflow panel root (`base("error")`) has `role="alert"`.
- Locale: `props.locale` or the NSH locale; `zh*` selects Chinese strings for the accessible name, export label (`导出 SVG`), overflow title/detail, and mirrors Tone's `isToneZhLocale` behavior.
- `testID` suffixes: `-frame`, `-canvas`, `-logo-overlay`, `-logo`, `-caption-row`, `-caption`, `-download`, `-download-text`, `-error`, `-error-icon`, `-error-title`, `-error-detail`.

## API — ToneQrCode

| Prop | Type | Default | Description |
|---|---|---|---|
| `value` | `string` | — | Text or URL encoded as UTF-8 bytes; empty falls back to `https://tonenote.chendahuang.com` |
| `size` | `number` | `168` | Canvas side in points (finite value > 0, else 168) |
| `moduleStyle` | `"rounded" \| "dots" \| "square"` | `"rounded"` | Module and eye geometry |
| `errorCorrectionLevel` | `"L" \| "M" \| "Q" \| "H"` | `"M"` (`"H"` with `logo`) | ISO error-correction level; a logo forces H |
| `quietZone` | `number` | `4` | Quiet-zone modules; finite values round and clamp to at least 2 |
| `invertOnDark` | `boolean` | `false` | Follow the current theme's surface/ink; off keeps light paper in dark mode |
| `logo` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | Center emblem in a paper badge; upgrades ECC to H and cuts out the center |
| `caption` | `JSX.Element \| JSX.Element[] \| string \| number \| null` | — | Caption beside the export button beneath the code |
| `downloadable` | `boolean` | `false` | Show the export button |
| `downloadFilename` | `string` | `"tone-qr.svg"` | Filename passed to `onExport` |
| `onError` | `(error: Error) => void` | — | Called when the payload overflows V10 capacity |
| `onExport` | `(svg: string, filename: string) => void` | — | NSH extension: receives the serialized SVG and filename; without it the SVG is copied to the clipboard |
| `locale` | `string` | NSH `locale()` | Copy locale (`zh*` → Chinese) |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra root style, merged last |
| `className` / `class` | `string` | — | Root class (`className` wins) |
| `accessibilityLabel` / `ariaLabel` / `"aria-label"` | `string` | localized default | Accessible name for the code image |
| `accessibilityDescription` | `string \| null` | — | Reader description on the code image |
| `testID` | `string` | — | Root id; derived suffix testIDs below |

Aliases: `QrCode` (and default export), `ToneQrCodeProps` / `QrCodeProps`, `ToneQrCodeStyle` / `QrCodeStyle`, `ToneQrCodeEccLevel` / `QrCodeEccLevel`.

## testID

| Suffix (prefixed by `testID`) | Element |
|---|---|
| `-frame` | Paper frame around the canvas (and logo) |
| `-canvas` | Canvas with `role="image"` and accessible name/description |
| `-logo-overlay` | Absolutely centered overlay (when a logo is set) |
| `-logo` | Logo badge |
| `-caption-row` | Caption + export row (when either is set) |
| `-caption` | Caption `Text` or JSX caption wrapper |
| `-download` | Export `Button` (accessible label `Export SVG` / `导出 SVG`) |
| `-download-text` | Export button label `Text` |
| `-error` | Overflow alert root (`role="alert"`) |
| `-error-icon` | 20pt `circle-alert` glyph (tinted `tone-danger`) |
| `-error-title` | Localized overflow title |
| `-error-detail` | Localized byte/limit detail |

## Look exports and pure helpers

`packages/tone/src/looks/qr-code.ts`:

- **Constants**: `QR_CODE_DEFAULT_VALUE`, `QR_CODE_DEFAULT_SIZE`, `QR_CODE_DEFAULT_MODULE_STYLE`, `QR_CODE_DEFAULT_ECC`, `QR_CODE_LOGO_ECC`, `QR_CODE_DEFAULT_QUIET_ZONE`, `QR_CODE_MIN_QUIET_ZONE`, `QR_CODE_DEFAULT_FILENAME`, `QR_CODE_LOGO_BOX_MIN`, `QR_CODE_LOGO_BOX_MAX`, `QR_CODE_LOGO_BOX_RATIO`, `QR_CODE_LOGO_CUTOUT_RATIO`, `QR_CODE_LOGO_CUTOUT_MIN_HALF`, `QR_CODE_FINDER_OUTER_RADIUS`, `QR_CODE_FINDER_INNER_RADIUS`, `QR_CODE_DOT_RADIUS`, `QR_CODE_ROUNDED_INSET`, `QR_CODE_ROUNDED_SIZE`, `QR_CODE_ROUNDED_RADIUS`, `QR_CODE_FRAME_PADDING`, `QR_CODE_ROOT_GAP`, `QR_CODE_CAPTION_GAP`, `QR_CODE_DOWNLOAD_HEIGHT`, `QR_CODE_DOWNLOAD_HEIGHT_TOUCH`, `QR_CODE_DOWNLOAD_PAD_X`, `QR_CODE_DOWNLOAD_GAP`, `QR_CODE_DOWNLOAD_ICON_SIZE`, `QR_CODE_ERROR_PADDING`, `QR_CODE_ERROR_CONTENT_MIN`, `QR_CODE_ERROR_CONTENT_MAX`, `QR_CODE_ERROR_GAP`, `QR_CODE_ERROR_INNER_GAP`, `QR_CODE_ERROR_ICON_SIZE`, `QR_ALIGN_CENTERS`, `QR_RS_BLOCKS`.
- **Encoder**: `gfMul`, `rsGeneratorPoly`, `rsComputeEc`, `computeFormatBits`, `computeVersionBits`, `getQrMaxBytes`, `shouldFlipMask`, `matchesFinderPenaltyPattern`, `scorePenalty`, `encodeQrMatrix`, `isQrCodeFinderCell`, `qrCodeFinders`.
- **Resolvers and copy**: `resolveQrCodeStyle`, `isQrCodeEccLevel`, `resolveQrCodeEcc`, `resolveQrCodeQuietZone`, `resolveQrCodeSize`, `resolveQrCodeValue`, `resolveQrCodeLogoBox`, `resolveQrCodeDownloadFilename`, `qrCodeViewBoxSize`, `qrCodeCutout`, `resolveQrCodeLabel`, `resolveQrCodeExportLabel`, `resolveQrCodeOverflowTitle`, `resolveQrCodeOverflowDetail`, `qrCodeErrorMessage`, `qrCodePalette`.
- **Drawing / serialization**: `drawQrCode(cx, width, height, options)`, `serializeQrCodeSvg(options)`.
- `qrCodeLook(options?)` returns `axis`, `size`, `invert`, `palette`, `logoBox`, `actionHeight` and getters `rootStyle`, `frameStyle`, `canvasStyle`, `logoOverlayStyle`, `logoBadgeStyle`, `captionRowStyle`, `captionTextStyle`, `downloadStyle`, `downloadHoverStyle`, `downloadActiveStyle`, `downloadFocusVisibleStyle`, `downloadContentStyle`, `downloadIconSize`, `downloadIconTint(hovered)`, `downloadLabelStyle(hovered)`, `downloadHitSlop`, `errorStyle`, `errorContentStyle`, `errorIconWrapStyle`, `errorIconSize`, `errorIconTint`, `errorTitleStyle`, `errorDetailStyle`.
- `toneLightToken` / `toneLightColor` were added to `packages/tone/src/theme.ts` (mirroring the dark-scheme readers) for the pinned light paper.

## Measurements

- `tests/components/qr-code.test.tsx` 3/3 passing: (1) capacities, GF(256)/RS codeword division, BCH format/version tables, masks, penalty (11×11 blank = 598), version selection incl. UTF-8 CJK, overflow per ECC, matrix structure, resolvers/copy, palette, Canvas op counts per style and cutout, SVG serialization/escaping; (2) frames 194/166/122pt for 168/140/96 canvases, 10pt root gap, caption 13pt muted, export button 28pt / 12pt 500, localized zh labels, logo badge 28pt centered, `onExport` default and custom filenames, overflow alerts (English/Chinese/ECC-H), `onError` messages, reactive value and overflow recovery; (3) dark scheme: frame and logo badge stay `#ffffffff`, `invertOnDark` frame becomes `#171719ff` and returns to white in light, text follows scheme.
- Captures: `docs/screenshots/qr-code/{light,dark}.png` 760×580 (web target; 711×529 content + 24/24 margins, visually checked). Gallery card "QR Code 矢量二维码" added after Rolling Number: gallery heights headless footer 21144 → 21457 (height 21191 → 21504), web 20302 → 20615 (1100×20615 light/dark recaptured, bottom crop visually checked).
- look-guard 3/3, audit 448 files 0 MUST/SHOULD, full `node scripts/run-tests.ts` 19/19, strict gate PASS (123/222).

## Differences from Tone

- **SVG → Canvas**: Tone renders `<svg>` with `<g>`, `<rect>`, `<circle>`; NSH has no SVG, so `drawQrCode` paints the same geometry on a `Canvas` (no DOM nodes to inspect; the same finder/module shapes are reproduced in both Canvas and exported SVG).
- **Download → `onExport` / clipboard**: Tone serializes a DOM clone and clicks an anchor to download `downloadFilename`. NSH has no file download or DOM, so the export button serializes the SVG string and calls `onExport(svg, filename)` (NSH extension); without a handler it writes the SVG to the clipboard via `Clipboard.writeText`.
- **Logo export**: Tone clones a live `<svg>` logo into the export; NSH draws only the badge placeholder because `logo` is arbitrary JSX and cannot be serialized. On screen the logo renders as a normal JSX badge overlay.
- **`invertOnDark` semantics / light pinning**: Tone adds `.light` / `data-tone-mode="light"` to the frame subtree so CSS variables resolve light even in dark mode (including logo content). NSH has no CSS-variable subtree and no light-scheme scope override, so `toneLightColor` pins the frame, badge surface/edge and Canvas ink to the light scheme; arbitrary JSX logo content itself still follows the ambient theme.
- **`data-slot` / `data-*` attributes**: Tone sets `data-slot="qr-code"`, `data-style`, `data-ecc`, `data-version`, `data-error="overflow"`, `data-tone-mode`; NSH has no data attributes (replaced by `testID` suffixes and accessibility data).
- **Error root**: Tone's overflow root is the container with `role="alert"`; in NSH the alert is the `-error` child (root wrapper stays stable while the payload flips between ok and overflow), with the same danger recipe and localized copy.
- **NSH additions**: `onExport`, `accessibilityLabel` / `ariaLabel` / `aria-label` name override, `accessibilityDescription`, `testID` suffixes, `toneLightColor` / `toneLightToken`, sanitized `moduleStyle` / `errorCorrectionLevel` / `size` / `quietZone` inputs and the exported encoder/helper surface.
- **Image role**: SVG `role="img"` maps to NSH Canvas `role="image"`; the accessible label defaults to the same localized string.
