---
title: Artifact Canvas
description: "ToneArtifactCanvas — Tone UI's split/dockable AI artifact collaboration canvas adapted to NSH Views, `nsh` Scroll / Overlay, `nsh/base` Button, ToneBadge, ToneSelect, ToneSegmentedControl, ToneCopyButton, ToneTooltip, ToneButton, ToneSpinner, ToneCodeBlock, ToneDiffViewer and `signal`: a `.tone-card` paper (16pt continuous corners, 1pt `tone-border`, `shadowCard`, clipped) with a subtle toolbar (1pt bottom rule; wrapped space-between row, 14×10pt padding, 8pt gaps) holding a 14pt/600 heading + optional neutral type badge + optional streaming spinner/label + optional 14pt muted summary on the left, and a wrapped right group with a sm version select, sm view-mode and (in preview) viewport segmented controls and a subtle-ruled utility group (ghost Copy, Download, Fullscreen, Close) on the right; an optional 2pt `tone-accent-soft` streaming bar with a pulsing half-width `tone-accent` segment; and a `recessed` scrollable body (260pt floor, 16pt padding) that swaps between preview (desktop `surface` card or 390pt mobile frame with 390px/iOS header and grabber pill), code (ToneCodeBlock), diff (ToneDiffViewer) and outline (surface panel with 2pt-gap, level-indented selectable rows, 14pt labels and mono meta). Fullscreen hosts the card in an NSH `Overlay` inset 16pt at z-index 50 with `shadowLg`."
order: 139
group: core
---

# Artifact Canvas

`ToneArtifactCanvas` is Tone's **split/dockable AI artifact collaboration canvas**: a card with a toolbar for title/type/summary, version selection, view-mode and viewport switches and copy/download/fullscreen/close actions, a streaming indicator bar, and a scrollable stage that renders a preview frame (desktop or 390pt mobile), syntax-highlighted code, a diff viewer or an indented outline for the active version. Tone builds it with React state, `AnimatePresence` view cross-fades, a translating streaming shimmer, `ToneBadge`, `ToneSelect`, `ToneSegmentedControl`, `ToneCopyButton`, `ToneTooltip`, `ToneCodeBlock`, `ToneDiffViewer` and a fixed modal fullscreen; on NSH the look layer holds all pure copy / version / effective-content / mode-availability / language / outline helpers and token styles, while `ui/artifact-canvas.tsx` composes `View`, `Text`, `Scroll`, `Overlay`, `Button` (`nsh/base`), the Tone components above and `signal`.

`looks/artifact-canvas.ts` exports the types, constants, pure helpers and `artifactCanvasLook`; `ui/artifact-canvas.tsx` renders the component and re-exports the helpers, constants and types. Both are exported from `nsh-tone` (and the looks/ui barrels). Seven Lucide glyphs were added to the bundled subset for this pattern: `code-2`, `file-diff`, `list-tree`, `monitor`, `smartphone`, `maximize-2` and `minimize-2` (subset now 48 icons).

## Layout and token geometry

| Part | Value |
|---|---|
| Root card | `.tone-card` paper: `card` fill, 1pt `tone-border`, `radii.lg` (16) continuous corners, `shadowCard`, clipping overflow, column layout; extra `style` merges last |
| Fullscreen overlay | `Overlay` layer at left/right/top/bottom 16pt, `zIndex: 50`; the card fills it (`height: 100%`) with `shadowLg` |
| Toolbar shell | `subtle` fill, 1pt `tone-border` bottom rule |
| Toolbar row | Wrapped space-between row (centre, 8pt gap, 14×10pt padding; Tone's `px-3 sm:px-3.5` fixed at 14) |
| Toolbar left | Shrinking row (8pt gap, `maxWidth: 100%`, `minWidth: 0`) wrapping a shrinking inner column |
| Title row | Row (centre, 8pt gap, `minWidth: 0`): 14pt/600/21 `tone-ink` heading with `-0.015em` tracking, single-line ellipsis, shrinking; optional neutral `ToneBadge` `typeLabel`; optional streaming row (6pt gap, non-shrinking) with a 12pt muted `ToneSpinner` (hidden from accessibility) and 13pt/500/19.5 `tone-text-secondary` "Streaming" / "生成中" label |
| Subtitle | Only when the active version has `summary` or `subtitle` is set: 14pt/21 `tone-text-muted`, 2pt top margin, single-line ellipsis |
| Toolbar right | Wrapped row (centre, trailing-aligned, 8pt gap, `maxWidth: 100%`, `minWidth: 0`): version `ToneSelect` (sm, `minWidth: 104`, `maxWidth: 100%`, growing 0 / shrinking 1) when versions exist; sm view-mode `ToneSegmentedControl` with bundled icons (`eye`, `code-2`, `file-diff`, `list-tree`); sm viewport `ToneSegmentedControl` (`monitor` / `smartphone`) only in preview mode; and a utility group (4pt gap, 1pt `tone-border-subtle` start rule, 6pt start padding) |
| Utility actions | Ghost `ToneCopyButton` (sm, icon + "Copy" / "Copied"; zh 复制 / 已复制) when the effective code is non-empty; ghost `ToneButton` `icon-sm` (28pt, 14pt glyph, 10pt corners, 44pt on touch) for Download (tooltip "Download" / 下载), Fullscreen (tooltip "Fullscreen"/"Exit fullscreen", icon `maximize-2` / `minimize-2`) and Close (`x`, only when `onClose` is set, tooltip "Close" / 关闭); each wrapped in `ToneTooltip` |
| Streaming bar | Only when `streaming`: 2pt full-width `tone-accent-soft` track (hidden from accessibility) with a half-width `tone-accent` segment that pulses unless reduced motion |
| Body | `Scroll` with `recessed` fill, 260pt minimum height and growing; inner content column with 16pt padding |
| Preview wrapper | Full-width; desktop stretches, mobile centres its child |
| Desktop preview card | Width 100%, `radii.xl` (22) corners, 1pt `tone-border`, `surface` fill, 16pt padding, `shadowXs`; empty content shows a centred 14pt/21 `tone-text-muted` "No preview content available" / "暂无可预览内容" line with 32pt vertical padding |
| Mobile preview card | Width 100%, max 390pt, `radii.xl` (22) corners, 1pt `tone-border-strong`, `surface` fill, `shadowMd`, clipped; header row (space-between, centre; 16×8pt padding; `subtle` fill; 1pt `tone-border-subtle` bottom rule) with mono 13pt/19.5 tabular `tone-text-faint` "390px" and "iOS" labels around a 56×6pt `tone-border-strong` grabber pill (hidden from accessibility); 16pt body padding around the preview content |
| Code view | `ToneCodeBlock` (`title` = effective filename, `showLineNumbers`, normalized language, copyable header) |
| Diff view | `ToneDiffViewer` (`filename`, `language`, `hunks`) |
| Outline view | `surface` panel (`radii.xl` (22) corners, 1pt `tone-border`, 8pt padding) with a 2pt-gap column of rows: space-between row (8pt gap, `radii.md` (10) corners, start padding `10 + (level − 1) × 16`, 10pt end padding, 8pt vertical padding, 44pt min height on touch), `hover` fill on hover, focus ring; 14pt/21 label (level 1 semibold `tone-ink`, deeper levels `tone-text-secondary`, single-line ellipsis) and optional mono 13pt/19.5 tabular `tone-text-faint` meta |

## Logic, copy and behaviour

- **Copy** (`resolveArtifactCanvasCopy`): `zh*` → `预览` / `代码` / `Diff` / `大纲` / `选择版本` / `画布视图模式` / `视口宽度` / `桌面` / `移动` / `复制` / `已复制` / `下载` / `下载 Artifact` / `全屏` / `退出全屏` / `全屏查看` / `退出全屏` / `关闭` / `关闭画布` / `生成中` / `暂无可预览内容`; otherwise the English strings listed above. `locale` defaults to NSH `locale()`.
- **Version resolution** (`resolveArtifactInitialVersionId`, `resolveArtifactActiveVersion`): the uncontrolled version starts at `defaultVersionId` when given, else the last version's id, else `""`. The active version is looked up by `activeVersionId ?? internalVersionId`; a missing id falls back to the last version, and no versions yields `null`.
- **Effective content** (`resolveArtifactEffective`): each field prefers the active version's value and falls back to the top-level prop (`preview`, `code`, `language`, `filename`, `hunks`, `outline`); the filename defaults to `${title}.txt` when neither version nor prop supplies one.
- **Available modes** (`artifactAvailableModes`): ordered `preview`, `code`, `diff`, `outline`; `preview` requires defined preview content, `code` requires defined code, `diff` requires non-empty `hunks`, `outline` requires non-empty `outline`. With none available the fallback is `["preview", "code"]` (so an empty artifact still offers preview with the empty-preview message and a code tab).
- **Active view mode** (`resolveArtifactViewMode`): the requested mode when available, else the first available mode. Switching versions therefore falls back automatically when the new version lacks the current mode (e.g. choosing a code-only version while in outline opens code).
- **Language normalization** (`resolveArtifactCodeLanguage`): `typescript` → `ts`, `javascript` → `js`, `shell` → `sh`, lower-cased; the allowed set is `tsx`, `ts`, `jsx`, `js`, `css`, `bash`, `sh`, `json`, `text`; unknown or missing → `text`.
- **Version options** (`resolveArtifactVersionOptions`): `{ value: id, label: timestamp ? "${label} · ${timestamp}" : label }`; undefined versions → `[]`.
- **Mode / viewport options** (`resolveArtifactModeOptions`, `resolveArtifactViewportOptions`): localized labels paired with bundled icon names (`eye`, `code-2`, `file-diff`, `list-tree`; `monitor`, `smartphone`).
- **Outline helpers** (`artifactOutlineIndent`, `artifactOutlineAriaLabel`): indent is `(level ?? 1 − 1) × 16` (missing level counts as 1); the accessible label is `label` plus ` meta` when meta is set.
- **Controlled / uncontrolled**: `activeVersionId`, `viewMode`, `viewport` and `fullscreen` are each controlled when defined, otherwise internal signals; the internal state still updates when uncontrolled. Callbacks `onVersionChange`, `onViewModeChange`, `onViewportChange`, `onFullscreenChange` fire on every user action; a controlled prop without its callback keeps the canvas on the parent's value.
- **Actions**: the Copy button writes the effective code and flips to "Copied" / "已复制"; Download calls `onDownload(effectiveCode ?? "", effectiveFilename)`; Close calls `onClose()`; Fullscreen toggles the `Overlay`; outline rows call `onSelectOutline(item)`. Haptics and sounds are no-ops on NSH.
- **Deviations**: view switches are instant (no `AnimatePresence` cross-fade); the streaming shimmer is a static half-width segment pulsing with `animate-pulse` instead of a translating sweep; fullscreen uses an NSH `Overlay` layer inset 16pt at z-index 50 instead of a `position: fixed` modal plus `useModalStack` (there is no Escape-to-exit handler); browser Blob/link downloads are omitted — the Download action only fires `onDownload`; the toolbar horizontal padding is fixed at 14pt (no `sm:` breakpoint); the copy/download/fullscreen/close controls reuse `ToneCopyButton` / `ToneButton` (ghost, 28pt `icon-sm`) inside `ToneTooltip`; `className` / `class` / `testID` / `style` are NSH additions; `data-slot`, `data-tone-artifact-canvas`, `data-streaming` and arbitrary HTML attributes do not apply.

## Accessibility

- The toolbar title, type badge and subtitle are plain text in reading order. Segmented controls expose group labels (`Canvas view mode` / `画布视图模式`, `Viewport width` / `视口宽度`) and option labels (`Preview`, `Code`, `Diff`, `Outline`; `Desktop`, `Mobile`); the version select is a `combobox` labelled `Select version` / `选择版本`.
- Utility actions are `Button`s with explicit accessible names: Copy (`Copy` / `Copied`; zh 复制 / 已复制), Download (`Download artifact` / `下载 Artifact`), Fullscreen (`Enter fullscreen` / `Exit fullscreen`; zh 全屏查看 / 退出全屏) and Close (`Close canvas` / `关闭画布`), with tooltips carrying the short labels (`Download`, `Fullscreen`, `Exit fullscreen`, `Close`; zh localized). The streaming spinner and 2pt streaming bar are hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`), so the visible "Streaming" / "生成中" label is announced once.
- Outline rows are `Button`s labelled `label meta` (or `label`), with focus rings; hover paints the `hover` fill. The mobile preview grabber pill is decorative and hidden from accessibility; the "390px" and "iOS" mono labels remain plain text.
- Code and diff views delegate accessibility to `ToneCodeBlock` and `ToneDiffViewer`; preview content is the caller's JSX and keeps its own semantics. The fullscreen `Overlay` mounts the same card above the root view; focus is not trapped and Escape is not wired to exit.

## API — `ToneArtifactCanvas`

| Prop | Type | Notes |
|---|---|---|
| `title` | `string` | Header title; also the default filename stem (`${title}.txt`) |
| `typeLabel` | `string` | Optional neutral `ToneBadge` beside the title |
| `subtitle` | `string` | Summary line when the active version has no `summary` |
| `versions` | `ReadonlyArray<ToneArtifactVersion>` | Artifact versions; the last one is active by default |
| `activeVersionId` | `string` | Controlled active version id |
| `defaultVersionId` | `string` | Initial active version id when uncontrolled (defaults to the last version) |
| `onVersionChange` | `(versionId: string) => void` | Version picker callback |
| `viewMode` | `"preview" \| "code" \| "diff" \| "outline"` | Controlled view mode |
| `defaultViewMode` | `"preview" \| "code" \| "diff" \| "outline" = "preview"` | Initial view mode when uncontrolled |
| `onViewModeChange` | `(mode: ToneArtifactViewMode) => void` | View-mode segmented control callback |
| `viewport` | `"desktop" \| "mobile"` | Controlled preview viewport |
| `defaultViewport` | `"desktop" \| "mobile" = "desktop"` | Initial preview viewport when uncontrolled |
| `onViewportChange` | `(viewport: ToneArtifactViewport) => void` | Viewport segmented control callback |
| `preview` | `JSX.Element` | Preview fallback when the active version has none |
| `code` | `string` | Code fallback |
| `language` | `string` | Language fallback (normalized to the Tone code-block set) |
| `filename` | `string` | Filename fallback (defaults to `${title}.txt`) |
| `hunks` | `ReadonlyArray<ToneDiffHunk>` | Diff fallback |
| `outline` | `ReadonlyArray<ToneArtifactOutlineItem>` | Outline fallback |
| `onSelectOutline` | `(item: ToneArtifactOutlineItem) => void` | Called when an outline row is pressed |
| `streaming` | `boolean = false` | Shows the streaming spinner/label and 2pt bar |
| `fullscreen` | `boolean` | Controlled fullscreen overlay state |
| `onFullscreenChange` | `(fullscreen: boolean) => void` | Fullscreen toggle callback |
| `onDownload` | `(content: string, filename: string) => void` | Download action; receives effective code and filename |
| `onClose` | `() => void` | When set, renders the close button and fires on press |
| `locale` | `string` | Copy locale (`zh*` → Chinese); default NSH `locale()` |
| `className` / `class` | `string` | Extra classes for the root card |
| `testID` | `string` | Root test ID; slot suffixes listed below |
| `style` | `ViewStyle` | Extra root style merged last |

`ToneArtifactVersion`: `{ id, label, timestamp?, summary?, preview?: JSX.Element, code?, language?, filename?, hunks?: ReadonlyArray<ToneDiffHunk>, outline?: ReadonlyArray<ToneArtifactOutlineItem> }`. `ToneArtifactOutlineItem`: `{ id, label, level?: 1 | 2 | 3, meta? }`.

### testID suffixes

- Root card: the bare `testID` (no suffix).
- Toolbar: `-toolbar-outer`, `-toolbar`, `-toolbar-left`, `-toolbar-left-inner`, `-title-row`, `-title`, `-type` (with `typeLabel`), `-streaming` (with `streaming`), `-streaming-spinner`, `-streaming-label`, `-subtitle` (when summary or subtitle is set), `-toolbar-right`.
- Controls: `-version` (ToneSelect; trigger `-version-trigger`, label `-version-label`), `-view` (ToneSegmentedControl; items `-view-item-preview`, `-view-item-code`, `-view-item-diff`, `-view-item-outline`), `-viewport` (items `-viewport-item-desktop`, `-viewport-item-mobile`; preview mode only), `-utility`, `-copy`, `-download` (tooltip `-download-tip`), `-fullscreen` (tooltip `-fullscreen-tip`), `-close` (tooltip `-close-tip`; with `onClose`).
- Streaming bar: `-stream-bar`, `-stream-bar-fill`.
- Stage: `-body` (Scroll), `-content`; preview: `-preview`, `-preview-desktop`, `-preview-empty`; mobile: `-preview-mobile`, `-preview-mobile-header`, `-preview-mobile-width`, `-preview-mobile-pill`, `-preview-mobile-os`, `-preview-mobile-body`; code: `-code` (ToneCodeBlock); diff: `-diff` (ToneDiffViewer); outline: `-outline`, `-outline-list`, `-outline-${item.id}`, `-outline-${item.id}-label`, `-outline-${item.id}-meta` (when meta is set).
- Fullscreen: `-fullscreen-layer` (the `Overlay`).

## Look exports and pure helpers

`packages/tone/src/looks/artifact-canvas.ts`:

- Types: `ToneArtifactViewMode`, `ToneArtifactViewport`, `ToneArtifactCodeLanguage`, `ToneArtifactOutlineItem`, `ToneArtifactVersion`, `ToneArtifactCanvasCopy`, `ArtifactCanvasFallback`, `ArtifactCanvasEffective`, `ToneArtifactModeOption`, `ToneArtifactViewportOption`, `ToneArtifactVersionOption`, `ArtifactCanvasLookOptions`.
- Constants: `ARTIFACT_TOOLBAR_PAD_X = 14`, `ARTIFACT_TOOLBAR_PAD_Y = 10`, `ARTIFACT_TOOLBAR_GAP = 8`, `ARTIFACT_TITLE_GAP = 8`, `ARTIFACT_STREAM_GAP = 6`, `ARTIFACT_STREAM_ICON_SIZE = 12`, `ARTIFACT_STREAM_BAR_HEIGHT = 2`, `ARTIFACT_BODY_PAD = 16`, `ARTIFACT_BODY_MIN_HEIGHT = 260`, `ARTIFACT_PREVIEW_PAD = 16`, `ARTIFACT_MOBILE_MAX_WIDTH = 390`, `ARTIFACT_MOBILE_HEADER_PAD_X = 16`, `ARTIFACT_MOBILE_HEADER_PAD_Y = 8`, `ARTIFACT_MOBILE_PILL_WIDTH = 56`, `ARTIFACT_MOBILE_PILL_HEIGHT = 6`, `ARTIFACT_EMPTY_PAD_Y = 32`, `ARTIFACT_UTILITY_ICON_SIZE = 14`, `ARTIFACT_UTILITY_BUTTON_SIZE = 28`, `ARTIFACT_UTILITY_RADIUS = 10`, `ARTIFACT_UTILITY_TOUCH_SIZE = 44`, `ARTIFACT_UTILITY_GAP = 4`, `ARTIFACT_UTILITY_GROUP_PAD_START = 6`, `ARTIFACT_OUTLINE_PAD = 8`, `ARTIFACT_OUTLINE_GAP = 2`, `ARTIFACT_OUTLINE_ROW_PAD_X = 10`, `ARTIFACT_OUTLINE_ROW_PAD_Y = 8`, `ARTIFACT_OUTLINE_ROW_GAP = 8`, `ARTIFACT_OUTLINE_RADIUS = 10`, `ARTIFACT_OUTLINE_INDENT_STEP = 16`, `ARTIFACT_OUTLINE_BASE_PAD_START = 10`, `ARTIFACT_OUTLINE_TOUCH_MIN_HEIGHT = 44`, `ARTIFACT_FULLSCREEN_INSET = 16`, `ARTIFACT_FULLSCREEN_Z_INDEX = 50`, `ARTIFACT_STREAM_SEGMENT_RATIO = 0.5`, `ARTIFACT_SUBTITLE_GAP = 2`.
- Pure functions: `resolveArtifactCanvasCopy`, `resolveArtifactInitialVersionId`, `resolveArtifactActiveVersion`, `resolveArtifactEffective`, `artifactAvailableModes`, `resolveArtifactViewMode`, `resolveArtifactVersionOptions`, `resolveArtifactCodeLanguage`, `resolveArtifactModeOptions`, `resolveArtifactViewportOptions`, `artifactOutlineIndent`, `artifactOutlineAriaLabel`, `artifactCanvasLook(options)` (reactive `rootStyle(fullscreen)`, `fullscreenOverlayStyle`, `toolbarOuterStyle`, `toolbarStyle`, `toolbarLeftStyle`, `toolbarLeftInnerStyle`, `titleRowStyle`, `titleStyle`, `streamingWrapStyle`, `streamingLabelStyle`, `subtitleStyle`, `toolbarRightStyle`, `versionSelectStyle`, `utilityGroupStyle`, `streamBarStyle`, `streamBarFillStyle`, `bodyScrollStyle`, `bodyContentStyle`, `previewWrapStyle(viewport)`, `previewCardStyle(viewport)`, `previewEmptyStyle`, `mobileHeaderStyle`, `mobileMonoStyle`, `mobilePillStyle`, `mobileBodyStyle`, `outlinePanelStyle`, `outlineListStyle`, `outlineRowStyle(hovered, level?)`, `outlineRowFocusVisibleStyle`, `outlineLabelStyle(level?)`, `outlineMetaStyle`, `ink`, `mutedInk`, `faintInk`).
- `packages/tone/src/ui/artifact-canvas.tsx` additionally exports `ToneArtifactCanvas`, `ToneArtifactCanvasProps`, the `ArtifactCanvas` / `ArtifactCanvasProps` aliases and a default export, and re-exports the constants, helpers and types above.
