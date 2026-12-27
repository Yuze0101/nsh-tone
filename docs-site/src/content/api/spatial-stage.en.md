---
title: Spatial Stage
description: "ToneSpatialStage and ToneSpatialPin — Tone UI's pure-neutral studio stage and floating glass callout pins on NSH Views: a clipped `radii.xl` (22pt) continuous-rounded stage on the `stage` paper token (`#f4f4f5` light / `#222225` dark, `#171719` surface when overridden) with a 1pt `tone-border`; `showFrame` or `frameMarks` adds eight 11×1pt `tone-stage-frame-mark` corner registration bars (above content at z 1, pointer-transparent, hidden from accessibility) plus the `shadowSoft` elevation; `ambient` (`none` / `warm` / `cool` / `neutral` default / `prism`) is accepted for parity and stays pure neutral (Tone only records `data-ambient`), as do the deprecated `ambientIntensity` / `ambientPosition`; `ToneSpatialPin` is a `Button` placed absolutely at `(x, y)` percentages and centred with `translate: -50% -50%`, solid floating paper (`popover`, 1pt `tone-border` / dark `tone-border-strong`, popover shadow, `radii.md` 10pt corners), 10×4pt padding, 6pt gap, 13pt/500 ink label, a leading 12pt `crosshair` glyph in `tone-text-muted` (`tone-accent-ink` when active; custom icon in `tone-text-secondary`; `icon={null}` omits it), and `active` accent edge plus a 2pt `tone-ring` halo; pins carry a neutral hover glint (0.55 hover, 1 press), a 0.98 press scale under full motion, focus ring and 44pt touch hit slop."
order: 151
group: core
---

# Spatial Stage

`ToneSpatialStage` and `ToneSpatialPin` are Tone's **pure-neutral studio stage and anchored glass callout pins** (catalog "Spatial Stage" 空间舞台, export `ToneSpatialStage` / `ToneSpatialPin`, registry item `glass`, source module `glass.tsx`). The stage is a clipped, rounded studio canvas; the pins are floating paper callouts that sit at percentage positions over it (e.g. `Content well · 180 ms`, `Nav · pinned`, `Inspector · on demand`) and switch an accent edge when active. Tone's stage emits `data-ambient` and `data-frame-marks` attributes and uses a `.tone-stage-frame::before` pseudo-element for eight 11×1pt registration-mark bars at the corners; its pins are `<button class="… tone-glass-floating …">` with a `Crosshair` glyph. On NSH, `looks/spatial-stage.ts` holds the ambient / frame normalization, pin coordinate / icon / label helpers, frame-mark geometry and stage / pin styles; `ui/spatial-stage.tsx` composes `View`, `Button` (`nsh/base`), `ToneIcon`, the glint layer helpers from the glass look and `signal`. One Lucide glyph was added for this entry: `crosshair` (subset now 63 icons).

`looks/spatial-stage.ts` exports the types, constants, pure helpers, `spatialStageLook` and `spatialPinLook`; `ui/spatial-stage.tsx` renders both components and re-exports the helpers, constants and types. All are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Stage root (`testID`) | `position: relative`, `overflow: hidden`, `radii.xl` (22pt) `borderCurve: "continuous"`, 1pt `tone-border` (`#e8e8ebff` / `#262629ff`), `stage` fill (`#f4f4f5` / `#222225`; dark surface override `#171719`), extra `style` merged last (size, `backgroundColor`, padding) |
| Frame shadow | When `showFrame` or `frameMarks`: `finishes.elevation.shadowSoft` (`0 2px 6px -2px #09090b09, 0 12px 28px -14px #09090b13` light; `0 4px 14px -4px #0000005c, 0 14px 32px -12px #0000007a` dark) |
| Frame layer (`-frame`) | Only when framed: absolute fill inside the 1pt border, `zIndex: 1`, `pointerEvents: "none"`, hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) |
| Registration marks (`-mark-${corner}-${axis}`) | Eight bars: four corners (`top-left`, `top-right`, `bottom-left`, `bottom-right`) × two axes. Horizontal: 11×1pt at `top: 0` or `bottom: 0`; vertical: 1×11pt at `top: 0` or `bottom: 0`; left corners pin left 0, right corners pin right 0; fill `tone-stage-frame-mark` (`#09090b29` light / `#ffffff33` dark) |
| Ambient | `ambient` (`none` / `warm` / `cool` / `neutral` default / `prism`, unknown → `neutral`), deprecated `ambientIntensity` / `ambientPosition` accepted and ignored; the stage is always pure neutral (no gradient layers), matching Tone's source |
| Pin root (`testID`) | `Button` styled as solid floating paper: `position: absolute`, `left: x%`, `top: y%`, `translate: "-50% -50%"` (centred on the anchor point), `popover` fill (`#ffffffff` / `#1d1d20ff`), 1pt `tone-border` (`#e8e8ebff` / dark `tone-border-strong` `#3f3f44ff`), popover shadow (`0 2px 6px -1px #09090b0d, 0 12px 28px -8px #09090b1c` light; `0 12px 32px -8px #0000008f, 0 4px 10px -2px #00000057` dark), `radii.md` (10pt) continuous corners, `overflow: hidden`, row centred, 6pt gap, 10×4pt padding; 28pt tall |
| Active pin | `active`: border `tone-accent` (`#09090b` light / `#fafafa` dark) and a 2pt halo bar appended to the shadow (`0 0 0 2px tone-ring`: `#09090b33` light / `#fafafa47` dark) |
| Leading glyph (`-icon`) | Default 12pt `crosshair` (`strokeWidth 1.5`, absolute), `tone-text-muted` idle → `tone-accent-ink` active; custom node in a `tone-text-secondary` slot (`flexShrink: 0`); `icon={null}` renders no slot; hidden from accessibility |
| Label (`-label`) | 13pt/500 ink, single line, string `label` / `children` (or custom node in a centred row) |
| Glint layer (`-glint`) | Only under full motion: absolute fill inside the border, `pointerEvents: "none"`, hidden from accessibility; `radial-gradient(circle at X% Y%, tone-glass-glint | tone-glass-press-glow 0%, transparent 68% | 64%)`, opacity 0 idle → 0.55 hover (mouse pointer only) → 1 pressed; `opacity` transition 220ms `out` |

## Logic and behaviour

- **Constants**: `SPATIAL_STAGE_AMBIENTS` (`none / warm / cool / neutral / prism`), `SPATIAL_STAGE_DEFAULT_AMBIENT = "neutral"`, `SPATIAL_STAGE_MARK_ARM = 11`, `SPATIAL_STAGE_MARK_THICKNESS = 1`, `SPATIAL_STAGE_FRAME_Z = 1`, `SPATIAL_PIN_PAD_X = 10`, `SPATIAL_PIN_PAD_Y = 4`, `SPATIAL_PIN_GAP = 6`, `SPATIAL_PIN_BORDER_WIDTH = 1`, `SPATIAL_PIN_ICON = 12`, `SPATIAL_PIN_RING_WIDTH = 2`, `SPATIAL_PIN_HEIGHT = 28`, `SPATIAL_PIN_CORNERS`.
- **Normalization**: `resolveSpatialAmbient` (unknown / undefined → `neutral`), `shouldShowSpatialFrame(showFrame, frameMarks)` (either true), `resolveSpatialPinCoord(value)` (numbers → `${n}%`, strings pass through), `resolveSpatialPinIconKind(icon)` (`null` → `none`, node → `custom`, omitted → `crosshair`), `resolveSpatialPinLabel(ariaLabel, label, children)` (non-empty `ariaLabel` → string `label` → string `children`).
- **Frame marks** (`spatialFrameMarkStyle(corner, axis)`): returns the absolute bar style (11×1 horizontal or 1×11 vertical) at the given corner in `tone-stage-frame-mark`; the component renders horizontal bars then vertical bars.
- **Stage look** (`spatialStageLook(options)`): reactive `ambient`, `showFrame`, `frameMarks`, `framed` (`showFrame || frameMarks`), `ambientIntensity` / `ambientPosition` (echoed), `stageStyle` (surface, border, radius, optional `shadowSoft`, extra style last), `frameLayerStyle`, `markStyle(corner, axis)`.
- **Pin look** (`spatialPinLook(options)`): reactive `active`, `pinStyle` (floating paper, radius, padding, border, popover shadow or accent edge + ring), `positionStyle(x, y)`, `labelStyle`, `iconTint` (muted → accent-ink when active), `iconSlotStyle`, `customIconTint`, `focusVisibleStyle` (double focus ring), `hitSlop` (none with a desktop pointer; 8pt on touch so the 28pt pin reaches the 44pt floor), `glintStyle(glint)`.
- **Pin interaction**: `onMouseEnter` / `onMouseMove` with `pointerType === "mouse"` update the glint point and raise hover to 0.55 under full motion; `onMouseLeave` clears hover and press; `onPressDown` sets the point and pressed state (glint 1, `scale: 0.98` when not reduced) and `onPressUp` releases; `onPress` calls `onClick`. Touch/pen pointers are ignored for glint. Reduced/instant motion suppresses the press scale and does not render the glint layer.
- **Deviations**: NSH has no HTML `<button>` or `data-ambient` / `data-frame-marks` attributes — the stage is a `View` whose CSS-only corner marks are rendered as eight child `View` bars in an absolutely positioned `-frame` layer (pixel-identical to `.tone-stage-frame::before`), and the ambient value is accepted without drawing a glow (Tone's own CSS defines no `[data-ambient]` styling either); pins are `nsh/base` `Button`s; the CSS `:active` / `tone-pressable` scale is driven by `onPressDown` / `onPressUp` signals; the `tone-glass-interactive::after` glint is a real child `View` layer updated from pointer events; `class` / `className` / `testID` / `style` are NSH additions; `ToneSlideToConfirm` from the same module is its own registry entry (`slide-to-confirm`).

## Accessibility

- Pins are `Button`s (`role="button"`), labelled by `ariaLabel` when given, otherwise a string `label` / `children` (custom nodes produce no automatic label — supply `ariaLabel`). The default crosshair glyph and custom icon slot are hidden from accessibility; the label text is the pin's name.
- Each pin carries the double-ring focus halo and, on coarse pointers, hit slop widening the 28pt pin to the 44pt touch target.
- The frame layer and its eight registration marks are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`) and take no pointer events; the stage itself carries no role, so its children are read in order (content, then pins).

## API — `ToneSpatialStage`

| Prop | Type | Notes |
|---|---|---|
| `ambient` | `"none" \| "warm" \| "cool" \| "neutral" \| "prism" = "neutral"` | Accepted for parity; the stage stays pure neutral |
| `ambientIntensity` | `"subtle" \| "regular" \| "strong" \| number` | Deprecated parity prop; ignored |
| `ambientPosition` | `string` | Deprecated parity prop; ignored |
| `showFrame` | `boolean = false` | Draw the corner registration marks and soft frame shadow |
| `frameMarks` | `boolean = false` | Alias of `showFrame` (either turns the frame on) |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Root test ID; the frame adds `-frame`, marks `-mark-${corner}-${axis}` |
| `style` | `ViewStyle` | Extra root style merged last |
| `children` | `JSX.Element \| JSX.Element[]` | Stage content (pins are absolutely positioned) |

### testID suffixes (stage)

- Root stage: the bare `testID`.
- Frame layer (only when framed): `-frame`.
- Registration marks: `-mark-top-left-horizontal`, `-mark-top-left-vertical`, `-mark-top-right-horizontal`, `-mark-top-right-vertical`, `-mark-bottom-left-horizontal`, `-mark-bottom-left-vertical`, `-mark-bottom-right-horizontal`, `-mark-bottom-right-vertical`.

## API — `ToneSpatialPin`

| Prop | Type | Notes |
|---|---|---|
| `x` | `number \| string` | Horizontal anchor: numbers become percentages (`50` → `"50%"`); strings pass through |
| `y` | `number \| string` | Vertical anchor |
| `label` | `string \| JSX.Element` | Visible label (alternative to `children`); string form names the button |
| `children` | `string \| JSX.Element \| JSX.Element[]` | Visible label content; string form names the button |
| `active` | `boolean = false` | Accent edge + 2pt `tone-ring` halo; default crosshair turns `tone-accent-ink` |
| `icon` | `JSX.Element \| null` | Omitted → 12pt `crosshair`; node → custom icon; `null` → no glyph |
| `ariaLabel` | `string` | Reader name overriding string `label` / `children` |
| `onClick` | `() => void` | Press callback |
| `class` / `className` | `string` | Extra classes appended after the look's |
| `testID` | `string` | Test ID on the pin button; `-icon`, `-label`, `-glint` suffixes |
| `style` | `ViewStyle` | Extra pin style merged last |

### testID suffixes (pin)

- Pin button: the bare `testID`.
- Icon slot (default crosshair or custom node): `-icon`; label text (string labels): `-label`; glint layer (full motion only): `-glint`.

## Look exports and pure helpers

`packages/tone/src/looks/spatial-stage.ts`:

- Types: `ToneSpatialAmbient`, `ToneSpatialAmbientIntensity`, `SpatialCorner`, `SpatialMarkAxis`, `SpatialStageLookOptions`, `SpatialPinLookOptions`.
- Constants: `SPATIAL_STAGE_AMBIENTS`, `SPATIAL_STAGE_DEFAULT_AMBIENT`, `SPATIAL_STAGE_MARK_ARM`, `SPATIAL_STAGE_MARK_THICKNESS`, `SPATIAL_STAGE_FRAME_Z`, `SPATIAL_PIN_PAD_X`, `SPATIAL_PIN_PAD_Y`, `SPATIAL_PIN_GAP`, `SPATIAL_PIN_BORDER_WIDTH`, `SPATIAL_PIN_ICON`, `SPATIAL_PIN_RING_WIDTH`, `SPATIAL_PIN_HEIGHT`, `SPATIAL_PIN_CORNERS`.
- Functions: `resolveSpatialAmbient`, `shouldShowSpatialFrame`, `resolveSpatialPinCoord`, `resolveSpatialPinIconKind`, `resolveSpatialPinLabel`, `spatialFrameMarkStyle`, `spatialStageLook(options)` (reactive `ambient`, `showFrame`, `frameMarks`, `framed`, `ambientIntensity`, `ambientPosition`, `stageStyle`, `frameLayerStyle`, `markStyle(corner, axis)`), `spatialPinLook(options)` (reactive `active`, `pinStyle`, `positionStyle(x, y)`, `labelStyle`, `iconTint`, `iconSlotStyle`, `customIconTint`, `focusVisibleStyle`, `hitSlop`, `glintStyle(glint)`).
- `packages/tone/src/ui/spatial-stage.tsx` additionally exports `ToneSpatialStage`, `ToneSpatialStageProps`, `ToneSpatialPin`, `ToneSpatialPinProps`, the `SpatialStage` / `SpatialStageProps` / `SpatialPin` / `SpatialPinProps` aliases and a default export (`ToneSpatialStage`), and re-exports the constants, helpers and types above.
