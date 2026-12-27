---
title: Signature Pad
description: "ToneSignaturePad — Tone UI's handwritten signature pad on NSH Canvas (bucket C: Canvas + pan): a recessed field-surface card with a 176pt drawing stage, optional dashed baseline, centered guide caption, signed-status/hint footer (hidden below 320pt) and Undo / Clear action buttons; responder-driven pressure strokes (1.2pt sampling, quadratic midpoint smoothing, round caps, 0.65–1.45× pressure weight), live ink in tone-ink, PNG data-URL export after each committed stroke via NSH OffscreenCanvas (headless pure-JS raster + PNG fallback), undo/clear reports null, invalid/disabled/readOnly states, ToneField/Fieldset/Form registration and inline ToneCollapse danger-ink errors."
order: 107
group: core
---

# Signature Pad

`ToneSignaturePad` is Tone's **handwritten signature pad** (bucket C: Canvas
+ pan): a recessed field-surface card containing a fixed-height drawing stage,
an optional dashed baseline, a centered guide caption shown before the first
committed stroke, and a footer bar with a signed status or hint and Undo /
Clear buttons. Strokes are drawn on an NSH `Canvas` with pressure-modulated
quadratic curves; each committed stroke exports a PNG data URL through
`onChange`, and clearing or undoing back to empty reports `null`. The
component integrates with `ToneField`, `ToneFieldset` and `ToneForm` and
renders inline errors through `ToneCollapse`.

Tone's implementation uses a DOM `<canvas>`, pointer capture, a hidden
`<input>` and `canvas.toDataURL()`. NSH has none of those DOM facilities:
the stage is the native `Canvas` element, strokes are claimed through the
responder system on the Canvas, form values register through
`useToneFormValue`, and PNG export uses NSH's native `OffscreenCanvas` when
available (scale = `pixelRatio()` clamped to 3), falling back to a pure JS
rasteriser + PNG encoder on headless runtimes.

## Layout and geometry

| Element | Value |
|---|---|
| stage (`height`) | 176pt default; finite positive number else 176 |
| compact threshold | `height < 110`: baseline and guide sit closer to the bottom edge |
| card | recessed field surface (`tone-bg-input`), 1pt `tone-border-control` edge (danger when invalid), `lg` 16pt corners, `inputTrough` shadow, clipped, 100% width, column layout |
| baseline (`showBaseline`, default true) | dashed 1pt `tone-border` rule, 20pt inset left/right, 32pt from stage bottom (16pt when compact) |
| guide | absolutely centered caption, `caption` 14pt `tone-ink-faint`, 16pt bottom padding (8pt compact), hidden once a stroke is committed |
| footer | row, space-between, 8pt gap, hairline `tone-border-subtle` top, `tone-bg-subtle` fill, 12pt horizontal × 6pt vertical padding |
| status / hint | 12pt `tone-ink-muted`, one line, shrinkable; hint hidden when the container is under 320pt (`SIGNATURE_PAD_HINT_MIN_WIDTH`, Tone's `hidden @[320px]:inline`) |
| signed status | 13pt `tone-ink-secondary` check glyph + `Signed · N strokes` / `已签名 · N 笔` (12pt muted) |
| action buttons | 28pt high with a pointer / 40pt on touch; 8pt horizontal padding, 4pt gap, `sm` 6pt corners, transparent fill; 12pt medium `tone-ink-secondary` label + 13pt glyph; hover `tone-bg-hover` + ink, active `tone-bg-active` + 0.97 scale, 110ms color transition; focus-visible double-ring halo; 0.45 opacity when disabled; touch hit-slop widens to 44pt |
| card disabled | opacity 0.45, drawing refused; readOnly keeps full opacity and refuses drawing |
| inline error | 13pt medium `tone-danger-ink` with 12pt alert glyph, 4pt top gap, inside `ToneCollapse` (`unmountOnExit`) |

## Stroke model and drawing

- **Samples**: a pointer sample is `{ x, y, pressure }` in canvas points.
  Pressure is normalised to the event's `pressure` when finite and positive,
  else `0.5`. Moves closer than `1.2pt` (`SIGNATURE_PAD_MIN_POINT_DISTANCE`)
  to the previous sample are skipped; moves do not append across strokes.
- **Pressure weight**: `clamp(0.75 + pressure × 0.65, 0.65, 1.45)` multiplies
  `strokeWidth` (2.2pt default; finite positive number else 2.2).
- **Single-point stroke**: filled dot of radius `strokeWidth × 0.55`.
- **Multi-point stroke**: Stroke `i = 1..n-1` draws a quadratic curve from
  the previous midpoint (or the first point for `i = 1`) to the next
  midpoint (or the last point for the last segment), with the previous
  sample as control point and line width `strokeWidth × weight(current
  sample)`. Curves use round caps and round joins.
- **Ink**: the on-screen Canvas draws in `tone-ink` (dark on light, light on
  dark) and re-records whenever the strokes, size, theme or stroke width
  changes through NSH's reactive `Canvas draw`. Exported PNGs use
  `tone-neutral-950` by default (`exportInkColor` overrides) so signatures
  stay dark on white print/PDF in either theme.
- **Drawing lifecycle**: `onStartShouldSetResponder` claims a touch when not
  disabled/readOnly; `onResponderGrant` starts the stroke and returns `true`
  (keeping scroll/native pans away); `onResponderMove` appends samples;
  `onResponderRelease` and `onResponderTerminate` commit; termination
  requests are refused. A stroke in progress is not yet "signed": the guide,
  status and Undo/Clear enabled state only change when the stroke commits on
  release (matching Tone's `signed` state updated in `emitChange`).

## Undo, clear and PNG export

- **Undo** removes the last stroke and re-exports the remaining strokes;
  with no strokes it is disabled. **Clear** removes every stroke, reports
  `onChange(null)` immediately and restores the guide and hint. Both buttons
  are disabled while disabled, readOnly or unsigned; both report `null`
  synchronously for the empty result.
- **Export**: after a non-empty commit the component exports the snapshot
  as a PNG data URL:
  - Size: `max(1, round(width × scale)) × max(1, round(height × scale))`,
    where `scale = resolveSignaturePadExportScale(pixelRatio())` (clamped
    to 1..3). `width`/`height` are the Canvas layout size in points.
  - Native path: `new OffscreenCanvas(width, height)` → draw strokes with
    `drawSignaturePadStrokes` → `convertToBlob({ type: "image/png", scale })`
    → `blob.arrayBuffer()` → base64 data URL.
  - Fallback path (when `convertToBlob` rejects, as in headless tests, or
    the platform renders no offscreen canvases): `rasterizeSignaturePadStrokes`
    paints the same primitives into an RGBA buffer at the same pixel size,
    then `encodeSignaturePadPng` writes a valid PNG (8-bit RGBA, stored
    deflate blocks, CRC32 + Adler32, IEND CRC `AE426082`).
  - `onChange` is called with `data:image/png;base64,…` on success, or
    `null` when export fails or the canvas area is empty. Exports are
    asynchronous; a run counter discards stale exports when a newer commit
    or clear happens first. `dataUrl` is also the value registered with
    `ToneForm` under `name`.
- **No onChange on mount**; the form value starts as `""`.

## Accessibility, forms and locale

- **Canvas**: `role="image"` with accessible name from explicit
  `accessibilityLabel` / `ariaLabel` / `aria-label`, else localized
  `Handwritten signature canvas` / `手写签名画布`. The accessible description
  joins the first unique non-empty entries of inline error, field error,
  `aria-describedby`, field description and `accessibilityDescription`.
- **Buttons**: NSH `nsh/base` `Button` (`role="button"`, keyboard
  activation) with localized names `Undo last stroke` / `撤销上一笔` and
  `Clear signature` / `清空签名`; disabled state is reflected to assistive
  technology and refuses presses.
- **Error**: the inline row is `role="alert"`; invalid state also switches
  the card edge to `tone-danger`. `ToneCollapse` keeps the last message while
  closing. `error` accepts a string or `true`; `false` suppresses an
  inherited form error message. `hasError` combines explicit `error`,
  `invalid`, form error, field invalid and `aria-invalid`.
- **Field / fieldset / form**: `ToneFieldContext` supplies `controlId` (as
  the card's native id), `name`, disabled, invalid, error message and
  description; `ToneFieldsetContext` supplies group disabled;
  `ToneFormContext` supplies `errorFor(name)` and value registration via
  `useToneFormValue`. `required` / `aria-required` / `aria-labelledby` are
  accepted for Tone API parity (NSH has no required state or hidden input).
- **Locale**: `locale` picks Chinese defaults for `zh*` locales (copy,
  canvas label, status, buttons); otherwise English. It falls back to NSH's
  current `locale()`. Copy helpers are exported for direct reuse.

## API — ToneSignaturePad

`ToneSignaturePad` (alias `SignaturePad`, default export; props type
`ToneSignaturePadProps` / `SignaturePadProps`):

| Prop | Type | Default | Description |
|---|---|---|---|
| `height` | `number` | `176` | Canvas stage height in points |
| `strokeWidth` | `number` | `2.2` | Base stroke width in points (pressure multiplies it) |
| `placeholder` | `string` | localized | Guide caption before the first stroke |
| `showBaseline` | `boolean` | `true` | Show the dashed baseline rule |
| `disabled` | `boolean` | `false` | Disable drawing and controls; dims to 0.45 |
| `readOnly` | `boolean` | `false` | NSH extension: lock drawing/controls without dimming |
| `required` | `boolean` | field required | Accepted for parity (no NSH required state) |
| `name` | `string` | field name | Form value key and form error lookup |
| `error` | `string \| boolean \| null` | — | Error message (and invalid) or invalid flag; `false` clears an inherited form error message |
| `exportInkColor` | `string` | `tone-neutral-950` | Ink color used in exported PNGs |
| `locale` | `string` | NSH locale | Locale for guide, labels, status and canvas name |
| `onChange` | `(dataUrl: string \| null) => void` | — | Called after each committed stroke, undo or clear with a PNG data URL or `null` |
| `invalid` | `boolean` | `false` | NSH extension: invalid state override |
| `id` | `string` | field controlId | Native id of the card root |
| `aria-label` | `string` | — | Overrides the canvas accessible name |
| `aria-invalid` | `boolean \| "true" \| "false"` | — | Marks the pad invalid |
| `aria-labelledby` | `string` | — | Accepted for parity |
| `aria-describedby` | `string` | — | Extra description joined into the canvas description |
| `aria-required` | `boolean \| "true" \| "false"` | — | Accepted for parity |
| `className` / `class` | `string` | — | Classes on the field-surface card |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the card |
| `wrapperStyle` | `Live<ViewStyle \| undefined>` | — | Extra style merged over the outer wrapper (NSH extension) |
| `accessibilityLabel` / `ariaLabel` | `string \| null` | — | NSH spellings of the canvas name override |
| `accessibilityDescription` | `string \| null` | — | Extra reader description |
| `testID` | `string` | — | Card root test id; suffixes listed below |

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

- `testID` — the field-surface card root.
- `${testID}-wrap` — outer wrapper View.
- `${testID}-stage` — relative stage container (height = `height`).
- `${testID}-baseline` — dashed baseline View (when `showBaseline`).
- `${testID}-guide`, `${testID}-placeholder` — guide overlay and caption Text.
- `${testID}-canvas` — the NSH `Canvas` (role `image`).
- `${testID}-footer`, `-status`, `-status-icon`, `-status-text`, `-hint` —
  footer bar and status/hint slots.
- `${testID}-actions`, `-undo`, `-undo-glyph`, `-undo-text`, `-clear`,
  `-clear-glyph`, `-clear-text` — action group and Undo / Clear buttons.
- `${testID}-error-collapse`, `${testID}-error`, `${testID}-error-text` —
  ToneCollapse root, alert row and message text.

## look exports and pure helpers

`packages/tone/src/looks/signature-pad.ts` exports:

- Types `SignaturePadPoint`, `SignaturePadStroke`, `SignaturePadStrokeOp`,
  `SignaturePadLookOptions`.
- Constants: `SIGNATURE_PAD_DEFAULT_HEIGHT` (176),
  `SIGNATURE_PAD_DEFAULT_STROKE_WIDTH` (2.2),
  `SIGNATURE_PAD_COMPACT_HEIGHT` (110),
  `SIGNATURE_PAD_MIN_POINT_DISTANCE` (1.2),
  `SIGNATURE_PAD_DEFAULT_PRESSURE` (0.5),
  `SIGNATURE_PAD_PRESSURE_BASE` (0.75),
  `SIGNATURE_PAD_PRESSURE_SCALE` (0.65), `SIGNATURE_PAD_MIN_WEIGHT` (0.65),
  `SIGNATURE_PAD_MAX_WEIGHT` (1.45),
  `SIGNATURE_PAD_DOT_RADIUS_RATIO` (0.55),
  `SIGNATURE_PAD_MAX_PIXEL_RATIO` (3), `SIGNATURE_PAD_BASELINE_INSET` (20),
  `SIGNATURE_PAD_BASELINE_BOTTOM` (32),
  `SIGNATURE_PAD_BASELINE_BOTTOM_COMPACT` (16),
  `SIGNATURE_PAD_GUIDE_BOTTOM` (16),
  `SIGNATURE_PAD_GUIDE_BOTTOM_COMPACT` (8),
  `SIGNATURE_PAD_FOOTER_PAD_X` (12), `SIGNATURE_PAD_FOOTER_PAD_Y` (6),
  `SIGNATURE_PAD_ACTION_HEIGHT` (28),
  `SIGNATURE_PAD_ACTION_HEIGHT_TOUCH` (40),
  `SIGNATURE_PAD_ACTION_PAD_X` (8), `SIGNATURE_PAD_ACTION_GAP` (4),
  `SIGNATURE_PAD_ACTION_ICON_SIZE` (13),
  `SIGNATURE_PAD_STATUS_ICON_SIZE` (13),
  `SIGNATURE_PAD_DISABLED_OPACITY` (0.45),
  `SIGNATURE_PAD_HINT_MIN_WIDTH` (320).
- Pure helpers: `resolveSignaturePadHeight`, `resolveSignaturePadStrokeWidth`,
  `isSignaturePadCompact`, `normalizeSignaturePadPressure`,
  `signaturePadPressureWeight`, `shouldAppendSignaturePadPoint`,
  `signaturePadStrokeOps`, `drawSignaturePadStrokes`,
  `resolveSignaturePadExportScale`, `resolveSignaturePadExportSize`,
  `resolveSignaturePadPlaceholder`, `resolveSignaturePadCanvasLabel`,
  `resolveSignaturePadHint`, `resolveSignaturePadStatus`,
  `resolveSignaturePadUndoLabel`, `resolveSignaturePadClearLabel`,
  `resolveSignaturePadUndoText`, `resolveSignaturePadClearText`,
  `signaturePadErrorTextStyle`.
- `signaturePadLook(options?)` returns `{ axis, height, strokeWidth,
  showBaseline, compact, outerStyle, rootStyle, hoverStyle, stageStyle,
  baselineStyle, guideWrapStyle, guideStyle, canvasStyle, footerStyle,
  statusWrapStyle, statusIconStyle, statusTextStyle, hintStyle,
  statusIconTint, actionsStyle, actionStyle(disabled), actionHoverStyle,
  actionActiveStyle, actionFocusVisibleStyle, actionDisabledStyle,
  actionContentStyle, actionHitSlop, actionGlyphSize,
  actionGlyphTint(hovered), actionLabelStyle(hovered, disabled), inkColor,
  exportInkColor, errorRowStyle, errorTextStyle, errorIconTint,
  transitionMs }`.

`packages/tone/src/looks/signature-pad-image.ts` exports:

- Types `SignaturePadRgba`, `SignaturePadExportOptions`.
- `parseSignaturePadColor(color, fallback?)` — parses `#rgb`, `#rgba`,
  `#rrggbb`, `#rrggbbaa`, `rgb()` / `rgba()` (comma or space syntax,
  percentages) into `{ r, g, b, a }`.
- `rasterizeSignaturePadStrokes(strokes, width, height, strokeWidth,
  inkColor, scale?, fallbackInkColor?)` → `{ width, height, rgba }`.
- `encodeSignaturePadPng(width, height, rgba)` → PNG bytes (stored blocks).
- `encodeSignaturePadBase64(bytes)`, `encodeSignaturePadPngDataUrl(width,
  height, rgba)`, `exportSignaturePadPng(options)` → `Promise<string | null>`.

## Measurements

- Component tests `tests/components/signature-pad.test.tsx` 4/4 (entry
  `tests/components/entries/signature-pad.tsx`, 1000×900, `platform:
  "linux"`):
  - Helpers: all constants; height/stroke width normalization; compact
    threshold; pressure fallback and weights; 1.2pt sampling; dot/curve ops
    for 1, 2 and 3 points with pressure widths; mock-context draw calls
    (clear, round caps, dot fill, quadratic stroke); export scale/size
    clamping and rounding; locale copy (en/zh, undo/clear labels and text);
    colour parsing (hex short/long/alpha, comma and space rgb/rgba,
    percentages, invalid fallback); rasteriser dot colour/alpha/transparent
    corners, scale 2 dimensions and custom ink channels, curve coverage;
    PNG signature/IHDR/IHDR data/IEND CRC `AE426082`/stored zlib header,
    decoded raw rows, invalid buffer error, base64 vectors, data-URL
    prefix; async `exportSignaturePadPng` fallback at scale 2 with custom
    ink and null for zero width.
  - Render/state: field surface tokens `#ffffffff`/`#8c8c91ff`/16pt radii;
    400×~218 card; canvas 398×176; baseline geometry (20pt inset, 32pt from
    bottom; compact 16pt); baseline hidden; guide copy/centering/14pt
    `#64646bff`; hint `Mouse, touch & stylus` 12pt `#505056ff` on main
    only (hidden under 320pt threshold); action buttons 28pt, 13pt glyphs,
    opacity 0.45 and disabled rejection when unsigned; zh button copy and
    labels; canvas role `image`/label/description; invalid edge
    `#ce2d32ff`, alert row `Signature is required`, canvas description;
    form error `Sign the waiver`; disabled 0.45 vs readOnly 1; field
    description merged; compact card height 138-ish.
  - Interaction: drag stroke exports `png:398x176:…:rgb10,10,11`, status
    `Signed · 1 strokes`, guide hidden, buttons enabled; touch tap adds dot
    stroke (`Signed · 2 strokes`); undo re-exports remainder; clear reports
    `main:null` immediately and restores guide/hint/disabled controls;
    `dragAndHold` keeps guide and disabled buttons until `drop()` commits;
    hover warms action label ink `#09090bff`; compact 96pt export; zh
    export and `已签名 · 1 笔`; custom `exportInkColor="#336699"` produces
    `rgb51,102,153`; invalid pad still draws; disabled/readOnly ignore
    drags without reports; form submit before drawing `form:empty`, after
    drawing `form:png:…`; PNGs decoded from stored-block payloads.
  - Dark: input `#121213ff`, edge `#6d6d73ff`, footer
    `#121213ff`, guide `#94949bff`, hint `#b4b4baff`, action
    label `#d4d4d8ff`, invalid edge `#cb3c41ff`, error ink `#ff9592ff`,
    disabled 0.45, export ink remains `rgb10,10,11` (neutral-950).
- Screenshots: `gallery/src/shots/signature-pad.tsx` 760×616 (web trim
  712×565 at +24+27, content bottom 592, 24pt bottom margin; light/dark
  inspected: main pad signed with two collinear drag strokes through pointer
  hit-testing, `Signed · 2 strokes`, enabled Undo/Clear, invalid error card,
  disabled card, zh-CN locale card, no-baseline custom-ink card).
  `gallery/src/demos/signature-pad.tsx` interactive pad with PNG export status
  added as a new card after Mention Input (starts a new row; headless App
  height 20136→20475, web 19273→19601; footer y headless 20428 / web 19559);
  gallery light/dark recaptured at 1100×19601 and bottom-cropped inspected;
  `tests/gallery.test.ts` gallery height 19601 and shot 760×616;
  `scripts/screenshot.ts` EXPECTED adds signature-pad light/dark.
- Gates: look-guard 3/3; `node scripts/tone.mjs audit` 0 violations;
  strict gate PASS (118/222).

## Differences from Tone

- **DOM canvas and hidden input**: Tone renders a native `<canvas>` inside a
  `div`, keeps a hidden `<input type="hidden" name value required>` for
  native forms and derives drawing-relative coordinates from
  `getBoundingClientRect()` + `clientX/Y`. NSH draws into the native `Canvas`
  element; the responder event's `locationX/Y` are already relative to the
  Canvas, and form values register through `useToneFormValue` (there is no
  hidden input, `data-*` attributes, `forwardRef` or DOM props spread).
- **Observers and redraws**: Tone calls a manual `redraw()` from
  `ResizeObserver` and `MutationObserver` in React effects; NSH's `Canvas`
  draw callback reactively re-records when strokes, size, tokens or stroke
  width change, so no observers exist.
- **Export**: Tone calls `canvas.toDataURL("image/png")` synchronously,
  clamping `devicePixelRatio` to 3. NSH uses native `OffscreenCanvas`
  (`convertToBlob({ type: "image/png", scale })`) when the platform renders
  it, then reads `Blob.arrayBuffer()` and base64-encodes; headless test
  runtimes and platforms without offscreen rendering fall back to a pure JS
  rasteriser (union coverage anti-aliasing, capsule segments) and a stored
  deflate PNG encoder. Both paths produce the same pixel dimensions
  (`max(1, round(size × scale))`). `onChange` is therefore asynchronous;
  stale exports are discarded by a run counter, and failures report `null`.
  The JS fallback parses `#rgb/#rgba/#rrggbb/#rrggbbaa` and `rgb()`/`rgba()`
  colours; the native path accepts any CSS colour token.
- **Pointer vs responder**: Tone uses `onPointerDown/Move/Up/Cancel` with
  `setPointerCapture`; NSH uses the responder system
  (`onStartShouldSetResponder`, `onResponderGrant`, `onResponderMove`,
  `onResponderRelease`, `onResponderTerminate`,
  `onResponderTerminationRequest={() => false}`). Pressure falls back to
  0.5 the same way; coalesced samples are not consumed in either version
  (Tone reads only the pointer event point).
- **Signed/commit state**: both versions keep the guide and disabled
  controls until a stroke ends: NSH tracks committed stroke count in
  `emitChange`, mirroring Tone's React `signed` state updated in
  `emitChange` rather than on pointer down.
- **Icons**: Tone imports `Undo2` and `Eraser` from `lucide-react`; the
  bundled NSH Tone icon subset (41 icons) does not include them, so the two
  action glyphs are local `Path2D` stroke drawings of the Lucide geometry at
  13pt (1.5pt absolute stroke, round caps/joins). The status check uses
  `ToneIcon name="check"`.
- **Buttons**: Tone uses native `<button>` elements with `tone-focus
  tone-pressable`; NSH uses `nsh/base` `Button` with look styles, 44pt touch
  hit-slop, and hovered/pressed tint state through signals. Touch height is
  40pt as in Tone plus 2pt hit-slop to meet the 44pt touch target floor.
- **Hint container query**: Tone uses `hidden @[320px]:inline` on the
  footer hint; NSH measures the Canvas layout width and shows the hint only
  when it reaches 320pt (`SIGNATURE_PAD_HINT_MIN_WIDTH`).
- **Invalid / disabled**: Tone sets `aria-invalid` / `data-disabled` on the
  root div and relies on CSS; NSH maps invalid to the card's danger edge
  and the `role="alert"` row, adds `invalid`, `readOnly`, `accessibility*`,
  `wrapperStyle` and `testID` suffixes, and does not expose an invalid
  state on the role-less card root (NSH requires a role to show state).
  `readOnly` is an NSH extension: it locks drawing and controls without
  dimming.
- **Error row**: Tone renders `ToneFieldInlineError` (React presence); NSH
  renders the same 13pt medium `danger-ink` alert row through `ToneCollapse`
  (`unmountOnExit`) and keeps the last message while exiting. `error`,
  `false` suppression, form error precedence and `hasError` combine explicit
  error/form error/field invalid/`aria-invalid` as in Tone.
- **Locale source**: Tone's `useToneLocale` is replaced by the `locale` prop
  falling back to NSH `locale()`; the `zh*` detection uses the shared
  `isChineseLocale` helper.
