---
title: Desktop Titlebar
description: "ToneDesktopTitlebar — Tone UI's desktop window titlebar on NSH `View`, `Text`, `nsh/base` `Button`, `ToneIcon` and `ToneKbd` (bucket B composite, catalog \"Desktop Titlebar\" 桌面端标题栏): a 38pt (`tone-titlebar-h`) `tone-glass-bar` chrome (`tone-bg` paper, 1pt `tone-rail` bottom rule, bar hairline shadow, clipped, non-selectable, opacity 1 focused / 0.75 unfocused, `role=\"toolbar\"`) holding three clusters. Left (`-left-cluster`): on `macos` either a 78pt native traffic-lights spacer (`-traffic-lights`, hidden from accessibility) or three 12pt simulated dots (`-dot-close`, `-dot-minimize`, `-dot-zoom`; danger / warning / success focused, muted unfocused; a 1pt `tone-border` ring); the optional `left` node (`-left`); the title block (`-title-block`, `-title` 13pt/600 ink, `-subtitle` 13pt muted from the `sm` 640pt window width). Centre: with `searchPlaceholder` a 26pt-tall command-search trigger (`-search`, stretches 120–300pt, `radii.sm` continuous corners, 1pt `tone-border`, `tone-bg-subtle` fill, 12pt `search` icon in `tone-ink-faint`, 13pt `tone-ink-muted` copy, plain `ToneKbd` shortcut chip `-search-shortcut` default `⌘K` from `sm`; hover `tone-border-hover` + ink; presses call `onSearchClick`). Right (`-right-cluster`): the optional `right` node (`-right`) and, on `windows`, after a 1pt `tone-border-subtle` start rule, a controls group (`-controls`) with three 24×28pt buttons (`-minimize`, `-maximize`, `-close`; `minus` 12pt, `square` 10pt, `x` 12pt glyphs in `tone-ink-muted` that hover to `tone-bg-hover` + ink, close to `tone-danger-solid` + `on-danger`) named 最小化 / 最大化 / 关闭 (zh) or `Minimize` / `Maximize` / `Close` (en). `platform=\"none\"` draws neither. `viewportWidth` (drives the `sm` breakpoint, default `windowSize().width`), `locale`, `class`/`className`, `testID` and `style` are NSH additions."
order: 159
group: core
---

# Desktop Titlebar

`ToneDesktopTitlebar` is Tone's **desktop window titlebar** (catalog "Desktop Titlebar" 桌面端标题栏, export `ToneDesktopTitlebar`, registry item `mobile`, source module `mobile.tsx`). Tone renders a `div` (`tone-glass-bar`) spanning the window top with `data-tauri-drag-region` / `WebkitAppRegion: drag` drag regions, macOS traffic lights (a native spacer or simulated red/yellow/green dots hidden from assistive tech), a left cluster for a back control and title/subtitle (subtitle and search shortcut hidden below the `sm` breakpoint), a centred command-search trigger button with a `kbd` shortcut chip, and on Windows a window-controls group (minimize / maximize / close). On NSH, `looks/desktop-titlebar.ts` holds the constants, pure resolvers and `desktopTitlebarLook`; `ui/desktop-titlebar.tsx` composes `View`, `Text`, `nsh/base` `Button`, `ToneIcon` and `ToneKbd` with `signal`.

`looks/desktop-titlebar.ts` exports the types, constants, helpers and `desktopTitlebarLook`; `ui/desktop-titlebar.tsx` renders the component and re-exports them. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Bar (bare `testID`) | `role="toolbar"`, `width: "100%"`, `height: 38` (`tone-titlebar-h`), row, vertically centred, `justifyContent: "space-between"`, 12pt gap, 12pt horizontal padding, 1pt `tone-rail` bottom rule (`#09090b11` light / `#ffffff14` dark), `tone-bg` fill (`#ffffffff` / `#0a0a0bff`), `toneFinishes().glass.barShadow` hairline, `overflow: "hidden"`, `userSelect: "none"`, `opacity: 1` focused / `0.75` unfocused; extra `style` merges last |
| Left cluster (`-left-cluster`) | Row centred, 8pt gap, `minWidth: 0`, `flexShrink: 1` |
| macOS native traffic-lights spacer (`-traffic-lights`) | Only on `macos` with `nativeTrafficLights` (default): 78pt (`tone-traffic-lights-w`) wide, full bar height, `alignSelf: "stretch"`, `flexShrink: 0`; hidden from accessibility (`accessibilityElementsHidden`, `importantForAccessibility: "no-hide-descendants"`) |
| macOS simulated dots (`-dots`) | Only on `macos` without native lights: 78pt wide, row centred, 8pt gap, 4pt start padding; three 12pt circles (`-dot-close`, `-dot-minimize`, `-dot-zoom`) with a 1pt `tone-border` ring (`#e8e8ebff` / `#262629ff`) and fill `tone-danger` / `tone-warning` / `tone-success` while focused (`#ce2d32ff` / `#b87700ff` / `#1a7e64ff` light, `#cb3c41ff` / `#ffc53dff` / `#237f66ff` dark) or `tone-bg-muted` (`#09090b0b` / `#ffffff13`) while unfocused; hidden from accessibility |
| Optional left node (`-left`) | Row centred, 4pt gap, `flexShrink: 0`; rendered when `left` is given |
| Title block (`-title-block`) | Row with baseline alignment, 8pt gap, `minWidth: 0`, `flexShrink: 1`; `-title` 13pt/600 `tone-ink` single-line ellipsis; `-subtitle` 13pt/400 `tone-ink-muted` ellipsis, laid out only from the `sm` 640pt window width |
| Centre search trigger (`-search`) | Only when `searchPlaceholder` is non-empty: `Button`, `flexGrow: 1`, `flexShrink: 1`, `flexBasis: 0`, `minWidth: 120`, `maxWidth: 300`, `height: 26`, row, `justifyContent: "space-between"`, 6pt gap, 12pt horizontal padding, `radii.sm` (6pt) continuous corners, 1pt `tone-border`, `tone-bg-subtle` fill (`#fafafaff` / `#121213ff`), accessible label = placeholder; hover border `tone-border-hover` (`#717176ff` / `#86868dff`); focus halo `focusRing()` |
| Search leading row | Row centred, 6pt gap, `minWidth: 0`, `flexShrink: 1`, stretched to the button height: 12pt `search` icon tinted `tone-ink-faint` (`#64646bff` / `#94949bff`) and `-search-text` 13pt/400 (muted at rest, `tone-ink` while hovered) |
| Search shortcut (`-search-shortcut`) | `ToneKbd variant="plain" size="md"` (no chrome; faint ink 12pt/500), `flexShrink: 0`, copy from `searchShortcut` (default `⌘K`), hidden below `sm` or when the shortcut copy is empty |
| Right cluster (`-right-cluster`) | Row centred, 6pt gap, `flexShrink: 0` |
| Optional right node (`-right`) | Same row as `-left`; rendered when `right` is given |
| Windows controls group (`-controls`) | Only on `windows`: 4pt start margin, 6pt start padding, 1pt `tone-border-subtle` start rule (`#09090b0e` / `#ffffff0f`), row centred; three `Button`s `-minimize`, `-maximize`, `-close`, each 28×24pt centred, `radii.sm` continuous corners, hover fill `tone-bg-hover` (close: `tone-danger-solid` `#ce2d32ff` / `#c6292eff`), glyphs `minus` 12pt, `square` 10pt, `x` 12pt in `tone-ink-muted` at rest that become `tone-ink` (close: `on-danger` `#ffffffff`) while hovered; focus halo `focusRing()` |

## Logic and behaviour

- **Constants**: `TITLEBAR_HEIGHT = 38`, `TITLEBAR_TRAFFIC_LIGHTS_WIDTH = 78`, `TITLEBAR_DOT_SIZE = 12`, `TITLEBAR_DOT_GAP = 8`, `TITLEBAR_DOT_PAD_START = 4`, `TITLEBAR_DOT_BORDER = 1`, `TITLEBAR_PAD_X = 12`, `TITLEBAR_GAP = 12`, `TITLEBAR_BORDER_BOTTOM = 1`, `TITLEBAR_LEFT_GAP = 8`, `TITLEBAR_LEFT_NODE_GAP = 4`, `TITLEBAR_TITLE_GAP = 8`, `TITLEBAR_RIGHT_GAP = 6`, `TITLEBAR_CONTROLS_MARGIN_START = 4`, `TITLEBAR_CONTROLS_PAD_START = 6`, `TITLEBAR_CONTROL_HEIGHT = 24`, `TITLEBAR_CONTROL_WIDTH = 28`, `TITLEBAR_MINIMIZE_ICON_SIZE = 12`, `TITLEBAR_MAXIMIZE_ICON_SIZE = 10`, `TITLEBAR_CLOSE_ICON_SIZE = 12`, `TITLEBAR_SEARCH_HEIGHT = 26`, `TITLEBAR_SEARCH_MAX_WIDTH = 300`, `TITLEBAR_SEARCH_MIN_WIDTH = 120`, `TITLEBAR_SEARCH_PAD_X = 12`, `TITLEBAR_SEARCH_INNER_GAP = 6`, `TITLEBAR_SEARCH_ICON_SIZE = 12`, `TITLEBAR_FONT_SIZE = 13`, `TITLEBAR_TITLE_WEIGHT = 600`, `TITLEBAR_MEDIUM_WEIGHT = 500`, `TITLEBAR_UNFOCUSED_OPACITY = 0.75`, `TITLEBAR_SM_BREAKPOINT = 640`, `TITLEBAR_TRANSITION_MS = 160` (`TONE_DURATIONS.control`), `TITLEBAR_DEFAULT_SHORTCUT = "⌘K"`.
- **Platform**: `resolveTitlebarPlatform(platform)` → `"windows"` / `"none"` verbatim, anything else (including `undefined`) is `"macos"`. `macos` draws the traffic-light spacer or dots on the left; `windows` draws the controls group on the right; `none` draws neither.
- **Labels**: `resolveDesktopTitlebarLabels(locale)` → `最小化` / `最大化` / `关闭` for `zh*` locales, `Minimize` / `Maximize` / `Close` otherwise. They name the three Windows control buttons; `locale` falls back to NSH `locale()`.
- **Focus**: `titlebarFocusOpacity(focused)` → 1 or 0.75; the whole bar dims when `focused={false}` and the simulated dots (when shown) switch from danger / warning / success to `tone-bg-muted`. `titlebarDotColor(index, focused)` resolves the fill.
- **Responsive `sm`**: `titlebarShowsWide(viewportWidth)` → true when a finite width is `>= 640`. It gates the subtitle and the search shortcut chip (`look.showSubtitle`, `look.showShortcut`). `viewportWidth` defaults to `windowSize().width` at render time.
- **Search trigger**: rendered only when `searchPlaceholder` has length. Hover state (`onMouseEnter` / `onMouseLeave`) swaps the edge to `tone-border-hover` and the copy to `tone-ink` (the icon tint stays faint, the plain shortcut chip keeps faint ink); pressing calls `onSearchClick`. The button's accessible label is the placeholder.
- **Window controls**: pressing minimize / maximize / close calls `onMinimize` / `onMaximize` / `onClose`. Each button tracks its own hover state to swap the glyph tint (the `ToneIcon` `tint` is a plain prop, so the icon is rendered in reactive hovered / not-hovered branches) while `Button`'s `hoverStyle` swaps the fill.
- **NSH deviations**: window drag regions (`data-tauri-drag-region`, `WebkitAppRegion`) have no NSH counterpart — the bar is a plain `View`, and the embedding desktop window decides its own drag region; the `sm:` breakpoint is driven by the `viewportWidth` prop or `windowSize().width` rather than a CSS media query; `viewportWidth` / `locale` / `class` / `className` / `testID` / `style` are NSH additions; the plain `ToneKbd` `"plain"` variant (no keycap chrome) was added for the search shortcut chip; `tone-bg-hover` on dark resolves through NSH tokens.

## Accessibility

- The bar is a `role="toolbar"` container; its buttons are exposed as children and the `search` trigger is named by `searchPlaceholder`; the Windows controls are named by their localized labels (`Minimize` / `Maximize` / `Close` or `最小化` / `最大化` / `关闭`).
- The native traffic-lights spacer and the simulated dots are hidden from the accessibility tree (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`): they are window chrome owned by the OS or purely decorative.
- The title / subtitle are plain text; the optional `left` and `right` nodes are whatever accessible controls the caller passes (e.g. `ToneButton`s).

## API — `ToneDesktopTitlebar`

| Prop | Type | Notes |
|---|---|---|
| `title` | `string` | Window / document title (13pt semibold ink, ellipsis) |
| `subtitle` | `string` | Optional subtitle after the title (13pt muted, ellipsis; hidden below 640pt) |
| `left` | `JSX.Element \| JSX.Element[]` | Optional node in the left cluster after the traffic lights (4pt gap) |
| `searchPlaceholder` | `string` | Command-search placeholder; when set, the centre search trigger is shown and named by it |
| `searchShortcut` | `string = "⌘K"` | Shell shortcut shown in the plain kbd chip (hidden below 640pt or when empty) |
| `onSearchClick` | `() => void` | Search trigger pressed |
| `right` | `JSX.Element \| JSX.Element[]` | Optional node in the right cluster before the window controls |
| `platform` | `"macos" \| "windows" \| "none" = "macos"` | `macos`: traffic lights; `windows`: window controls; `none`: neither |
| `nativeTrafficLights` | `boolean = true` | On macOS reserve a clean 78pt native spacer instead of painting simulated dots |
| `onMinimize` / `onMaximize` / `onClose` | `() => void` | Windows control callbacks |
| `focused` | `boolean = true` | Window focus: dims the bar to 0.75 and greys the simulated dots when false |
| `locale` | `string` | Copy locale for window control names (`zh*` → Chinese); falls back to NSH `locale()` |
| `viewportWidth` | `number` | Window width for the 640pt `sm` breakpoint (NSH addition; defaults to `windowSize().width`) |
| `class` / `className` | `string` | Extra classes on the bar |
| `testID` | `string` | Bar test id; suffixes below |
| `style` | `ViewStyle` | Extra bar style merged last |

### testID suffixes

- `-left-cluster`; `-traffic-lights` native spacer; `-dots` simulated row with `-dot-close`, `-dot-minimize`, `-dot-zoom`; `-left` optional node wrapper; `-title-block` with `-title` and `-subtitle`; `-search` trigger with `-search-text` and `-search-shortcut`; `-right-cluster`; `-right` optional node wrapper; `-controls` Windows group with `-minimize`, `-maximize`, `-close` (each with an `-icon` child).

## Look exports and pure helpers

`packages/tone/src/looks/desktop-titlebar.ts`:

- Types: `DesktopTitlebarPlatform`, `DesktopTitlebarLookOptions`, `DesktopTitlebarLabels`, `DesktopTitlebarLook`.
- Constants: `TITLEBAR_*` (above).
- Functions: `resolveTitlebarPlatform`, `resolveDesktopTitlebarLabels`, `titlebarFocusOpacity`, `titlebarShowsWide`, `titlebarDotColor`, `desktopTitlebarLook(options)`.
- Look members: reactive `platform`, `nativeTrafficLights`, `focused`, `wide`, `labels`, `height`, `barStyle`, `leftClusterStyle`, `nativeLightsStyle`, `simulatedLightsStyle`, `dotStyle(index)`, `leftNodeStyle`, `titleBlockStyle`, `titleStyle`, `subtitleStyle`, `showSubtitle`, `showShortcut`, `searchStyle`, `searchHoverStyle`, `searchTextStyle(hovered)`, `searchLeadingStyle`, `searchIconTint`, `searchShortcutStyle`, `rightClusterStyle`, `controlsGroupStyle`, `controlStyle`, `controlHoverStyle(close)`, `controlTint(close, hovered)`, `controlFocusStyle`, `searchFocusStyle`.
- `packages/tone/src/ui/desktop-titlebar.tsx` additionally exports `ToneDesktopTitlebar`, `ToneDesktopTitlebarProps`, the `DesktopTitlebar` / `DesktopTitlebarProps` aliases and a default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/desktop-titlebar.test.tsx` (4 NSH tests): constants / platform and locale resolvers / focus opacity / `sm` breakpoint / dot colours / every look style across platforms, focus, width, locale and extra style; static light layouts (macOS native spacer, simulated dots at [13, 231, 78, 12] with one 12×12 dot each, title block, Back / Share nodes, 300×26 search with shortcut chip, Windows controls group 91pt wide with 28×24 buttons and 10/12pt glyphs, `none` and bare cards, 500pt narrow bar hiding subtitle and shortcut); interactions (hover search border + ink copy, press log, left/right node presses, simulated-dot card search, focus toggle dim 0.75 and muted dots, zh control names, platform cycle macos → windows → none → macos, Windows control press and hover fills, title toggle, search removal, native toggle to dots, narrow width breakpoint); dark tokens (bar, rail rule, shadow, title/subtitle, search surface/border/muted copy/shortcut, hover border + ink, dark dot fills and ring, controls rule, danger-solid close hover, non-danger minimize hover). `tests/components/kbd.test.tsx` adds the plain `ToneKbd` variant (no chrome, faint ink).
- Screenshots: `docs/screenshots/desktop-titlebar/light.png`, `dark.png` (800×400) captured in the searched state via `initialSearch`.
- Demo: `gallery/src/demos/desktop-titlebar.tsx` (700-wide Tone Studio editor window card: macOS glass bar with Back / Share nodes, title block "Tone Studio" / "main", command search trigger ⌘P, 168pt editor body with selectable `modules/` files, platform / native lights / focus / locale toggles; `demo-dt-` prefix; `viewportWidth={700}`) with two interaction tests in `gallery/App.test.tsx`; `docs/screenshots/gallery/{light,dark}.png` (1100×40600).
- Docs: `docs-site/src/content/api/desktop-titlebar.{zh,en}.md`.
