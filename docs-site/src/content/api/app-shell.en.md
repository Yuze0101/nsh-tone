---
title: App Shell
description: "ToneAppShell — Tone UI's standard application frame on NSH `View`, `Scroll`, `ToneSheet`, `ToneBottomTabBar`, `ToneIcon` and `ToneButton` (catalog \"App Shell\" 应用框架, registry item `navigation`): a `tone-bg` row with optional desktop sidebar (surface fill, 1pt `tone-rail` end rule, 48pt header row, 12pt padded scroll, subtle-ruled footer; 240pt or 64pt collapsed), a desktop main column (48pt header bar with subtle rule, centred content well capped by `maxWidth` 640/768/1024/1280pt or `full`, 24pt page padding) and an optional right inspector column (surface fill, 1pt `tone-border` start rule, 48pt header with title and 32pt close button, 16pt padded scroll, collapses to width 0 when closed); below 768pt (or `forceMobile`) a mobile layout with a 48pt header (menu / back, title, subtitle, right slot), the sidebar in a left `ToneSheet` and the inspector in a right `ToneSheet` below 1024pt, plus an optional `ToneBottomTabBar`; zh / en reader labels and dark tokens."
order: 171
group: core
---

# App Shell

`ToneAppShell` is Tone's **standard application frame** (catalog "App Shell" 应用框架, registry item `navigation`, Tone `shells.tsx` `ToneAppShell`): the full-page skeleton with sidebar, top header, centred main content well, right-hand inspector, and the mobile equivalents (header bar, sidebar drawer sheet, inspector sheet, bottom tab bar). It is a pattern composed from NSH primitives: `looks/app-shell.ts` holds the constants, breakpoint / width resolvers, zh / en labels and `appShellLook`; `ui/app-shell.tsx` composes `View`, `Scroll`, `ToneSheet`, `ToneBottomTabBar`, `ToneIcon` and signals. Both are exported from `nsh-tone` (and the looks/ui barrels).

## Layout and token geometry

| Part | Value |
|---|---|
| Root (`testID`) | `View` row, `flex: 1`, `width: 100%`, `minWidth: 0`, `overflow: hidden`, `tone-bg` fill; full window height (`minHeight: windowSize().height`) unless `contained` (`height: 100%`, internal scroll); extra `style` merged last; `class` / `className` on the root |
| Desktop sidebar (`-sidebar`) | Shown when not mobile and any of `sidebar` / `sidebarHeader` / `sidebarFooter` is given: width from `resolveAppShellSidebarWidth` (`sidebarWidth` default 240, or 64 when `sidebarCollapsed`), `surface` fill, 1pt `tone-rail` end rule, column. `-sidebar-header`: min-height 48pt, 16pt / 6pt padding, 1pt `tone-border-subtle` bottom rule. `-sidebar-scroll`: `Scroll` with 12pt padding. `-sidebar-footer`: 12pt padding, 1pt `tone-border-subtle` top rule |
| Main column (`-main-column`) | `flex: 1`, `minWidth: 0`, column (clipped when `contained`) |
| Desktop header (`-header`) | `role="header"`, min-height 48pt, row, space-between, 8pt gap, 16pt horizontal padding (20pt when no inspector trigger), 6pt vertical padding, 1pt `tone-border-subtle` bottom rule, `tone-bg` fill; rendered only when `header` is given or a sheet inspector trigger exists; ends with the 44pt inspector trigger icon button (`sliders-horizontal`) when an inspector is present and the layout is compact (< 1024pt) |
| Main well (`-main`) | `flex: 1`, `width: 100%`, `alignSelf: center`, `maxWidth` from `resolveAppShellMaxWidth` (`sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280, default `xl`; `full` unbounded), page padding 24pt (16pt horizontal on mobile) unless `padded={false}`; `nativeID` = `mainId ?? tone-main-N`; `mainClassName` applied |
| Desktop inspector (`-inspector`) | Shown when not mobile, `inspector` given and width ≥ 1024pt (or `forceMobile={false}`): `role="region"`, `accessibilityLabel` = `inspectorTitle ?? "Inspector"` (`检查器`), `accessibilityState { expanded }`; width `inspectorWidth` (300 default) when open (default true on desktop), 0 when closed; `surface` fill, 1pt `tone-border` start rule while open, clipped column. `-inspector-header`: 48pt row with 13pt / 600 ink title (`-inspector-title`) and a 32pt close button (`-inspector-close`, `x` icon, `role="button"`) when `onInspectorClose` is given. `-inspector-scroll`: `Scroll` with 16pt padding |
| Mobile header (`-mobile-header`) | Shown when mobile: `role="header"`, min-height 48pt, row, 8pt gap, 12pt / 4pt padding, 1pt `tone-border-subtle` bottom rule, `tone-bg` fill. Left slot: `mobileHeaderLeft` override, or a 44pt back button (`-back`, `arrow-left`, `onMobileBack`), or the 44pt menu button (`-menu`, `menu`, opens the sidebar sheet; `accessibilityState { expanded }`). Middle: `mobileTitle` (`-mobile-title`, 14pt / 600 ink; falls back to `header`) and `mobileSubtitle` (`-mobile-subtitle`, 13pt muted). Right slot: `mobileHeaderRight` override or the inspector trigger (`-inspector-trigger`, `sliders-horizontal`, `accessibilityLabel` = `inspectorTitle ?? "Open inspector panel"`) |
| Sidebar sheet (`-sidebar-sheet`) | Shown when the sidebar exists and `mobileSidebarDrawer !== false`: left `ToneSheet` (title `mobileSidebarTitle`), controlled by `mobileSidebarOpen` / `onMobileSidebarOpenChange` or internal state; body contains `-sidebar-sheet-header` and `-sidebar-sheet-footer` (1pt subtle rules, 10pt padding) around the sidebar content |
| Inspector sheet (`-inspector-sheet`) | Shown when `inspector` is given and the layout is compact (mobile, or width < 1024pt unless `forceMobile={false}`): right `ToneSheet` titled `inspectorTitle`; open through `-inspector-trigger`, closes through the sheet and fires `onInspectorClose` |
| Mobile tabs (`-tabs`) | Shown when mobile, `mobileTabs` is non-empty and `onMobileTabChange` is given: `ToneBottomTabBar` with `activeId` = `activeMobileTabId ?? first item`, `position` `sticky` when `contained` else `fixed`, `locale` forwarded |
| Icon buttons | 44pt square (`radii.md`, continuous, transparent, hover `hover` fill, focus ring); 18pt `tone-ink` `ToneIcon` with `TONE_ICON_STROKE` (absolute stroke width) |

## Logic and behaviour

- **Constants**: `APP_SHELL_SIDEBAR_WIDTH = 240`, `APP_SHELL_SIDEBAR_COLLAPSED_WIDTH = 64`, `APP_SHELL_INSPECTOR_WIDTH = 300`, `APP_SHELL_MOBILE_BREAKPOINT = 768`, `APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT = 1024`, `APP_SHELL_HEADER_MIN_HEIGHT = 48`, `APP_SHELL_HEADER_PAD_X = 16`, `APP_SHELL_HEADER_PAD_Y = 6`, `APP_SHELL_SIDEBAR_PAD = 12`, `APP_SHELL_INSPECTOR_PAD = 16`, `APP_SHELL_MAIN_PAD = 24`, `APP_SHELL_MAIN_PAD_MOBILE = 16`, `APP_SHELL_ICON_BUTTON_SIZE = 44`, `APP_SHELL_INSPECTOR_CLOSE_SIZE = 32`, `APP_SHELL_MAX_WIDTHS = { sm: 640, md: 768, lg: 1024, xl: 1280 }`.
- **Breakpoints**: `shouldUseAppShellMobile(forceMobile, windowWidth)` → `forceMobile` when set, else width < 768; `shouldUseAppShellSheetInspector(forceMobile, windowWidth)` → `forceMobile` when set, else width < 1024. `forceMobile={false}` keeps the desktop frame even in a narrow window (used by contained demos).
- **Width resolution**: `resolveAppShellSidebarWidth(sidebarWidth, sidebarCollapsed)` returns 64 when collapsed, else `sidebarWidth` if finite and > 0, else 240. `resolveAppShellMaxWidth(maxWidth)` returns `undefined` for `"full"`, the table value for `sm`–`xl`, and defaults to `xl` (1280).
- **Sidebar drawer state**: controlled by `mobileSidebarOpen` / `onMobileSidebarOpenChange`, or internal `signal(false)`; the menu button sets it true, the sheet's `onOpenChange` mirrors it.
- **Inspector state**: on desktop the column is open unless `inspectorOpen === false`; in the compact sheet it opens on trigger press and closes on sheet dismissal, calling `onInspectorClose`; with `inspectorOpen` controlled, the component mirrors the prop and still reports closes.
- **Main landmark id**: `mainId` or an auto `tone-main-N` (module counter) set as `nativeID` on `-main`.
- **Reader labels**: `resolveAppShellLabels(locale)` returns `{ openMenu, openInspector, closeInspector, inspector, back }` in en or zh (`zh*` → `打开导航菜单`, `打开检查器面板`, `关闭检查器`, `检查器`, `返回`); `locale` falls back to NSH `locale()`.

## Accessibility

- Desktop header and mobile header are `role="header"`; the desktop inspector is `role="region"` named by `inspectorTitle` or the localized `Inspector` label and exposes `expanded`; the menu and inspector trigger icon buttons are `role="button"` with localized labels and `expanded` state; the close button is `role="button"` with the localized `Close inspector` label; the main well carries the `nativeID` landmark (`mainId` / auto `tone-main-N`).
- NSH deviations: no web-only skip-to-content link; no CSS view-transition anchor classes (`viewTransition` accepted and ignored); the desktop header is a plain `tone-bg` bar rather than a scroll-crystallizing glass bar because the shell's main column is not a window scroll container; the inspector trigger icon is `sliders-horizontal` (the bundled Lucide subset has no `panel-right`); `contained`, `forceMobile`, `maxWidth`, `sidebarWidth`, `class` / `className`, `mainClassName`, `testID`, `style` and `locale` as `Live` are NSH additions.

## API — `ToneAppShell`

| Prop | Type | Notes |
|---|---|---|
| `sidebar` | `JSX.Element \| JSX.Element[] \| string` | Sidebar content (degrades to a left sheet on mobile) |
| `sidebarHeader` / `sidebarFooter` | `JSX.Element \| JSX.Element[] \| string` | Sidebar header / footer slots (desktop and sheet) |
| `sidebarWidth` | `number = 240` | Desktop sidebar width |
| `sidebarCollapsed` | `boolean` | Compact 64pt icon rail |
| `mobileSidebarDrawer` | `boolean = true` | Expose the sidebar as a mobile left sheet |
| `mobileSidebarOpen` / `onMobileSidebarOpenChange` | `boolean` / `(open: boolean) => void` | Controlled mobile drawer |
| `mobileSidebarTitle` | `string` | Sheet title |
| `inspector` | `JSX.Element \| JSX.Element[] \| string` | Right inspector / detail panel |
| `inspectorTitle` | `string` | Inspector header title (default localized `Inspector`) |
| `inspectorWidth` | `number = 300` | Desktop inspector width |
| `inspectorOpen` / `onInspectorClose` | `boolean` / `() => void` | Controlled desktop open state; close handler for the desktop close button and compact sheet |
| `header` | `JSX.Element \| JSX.Element[] \| string` | Desktop header content (also the mobile title fallback) |
| `mobileTitle` / `mobileSubtitle` | `JSX.Element \| JSX.Element[] \| string` | Mobile header title / subtitle |
| `mobileHeaderLeft` / `mobileHeaderRight` | `JSX.Element \| JSX.Element[] \| string` | Override the mobile header left / right slots |
| `onMobileBack` | `() => void` | Adds a back button as the mobile header left slot |
| `mobileTabs` | `ReadonlyArray<ToneBottomTabItem>` | Mobile bottom tab items |
| `activeMobileTabId` | `string` | Active tab id (defaults to the first item) |
| `onMobileTabChange` | `(id: string) => void` | Required with `mobileTabs` to render the tab bar |
| `mainId` | `string` | Explicit `nativeID` of the main landmark (auto `tone-main-N`) |
| `maxWidth` | `"sm" \| "md" \| "lg" \| "xl" \| "full" = "xl"` | Content well max width (640 / 768 / 1024 / 1280 / unbounded) |
| `padded` | `boolean = true` | Default 24pt (16pt horizontal mobile) page padding |
| `forceMobile` | `boolean` | Force mobile / desktop layout regardless of window width |
| `contained` | `boolean` | Fill a parent box (`height: 100%`, internal scroll) instead of the full window height |
| `viewTransition` | `boolean` | Accepted for parity (ignored) |
| `locale` | `Live<string \| undefined>` | zh / en reader labels; falls back to NSH `locale()` |
| `class` / `className` | `string` | Extra classes on the root |
| `mainClassName` | `string` | Extra classes on the main well |
| `style` | `Live<ViewStyle \| undefined>` | Extra root style merged last |
| `testID` | `string` | Root id; suffixes below |
| `children` | `JSX.Element \| JSX.Element[]` | Main content |

### testID suffixes

- `-sidebar`, `-sidebar-header`, `-sidebar-scroll`, `-sidebar-footer`, `-main-column`, `-header`, `-main`, `-inspector`, `-inspector-header`, `-inspector-title`, `-inspector-close`, `-inspector-scroll`, `-mobile-header`, `-mobile-title`, `-mobile-subtitle`, `-menu`, `-back`, `-inspector-trigger`, `-sidebar-sheet`, `-sidebar-sheet-header`, `-sidebar-sheet-footer`, `-inspector-sheet`, `-tabs`.

## Look exports and pure helpers

`packages/tone/src/looks/app-shell.ts`:

- Types: `ToneAppShellMaxWidth`, `ToneAppShellLabels`, `AppShellLookOptions`, `Live` (re-export).
- Constants: `APP_SHELL_*` (above).
- Functions: `resolveAppShellLabels(locale?)`, `resolveAppShellMaxWidth(maxWidth?)`, `resolveAppShellSidebarWidth(sidebarWidth, sidebarCollapsed)`, `shouldUseAppShellMobile(forceMobile, windowWidth?)`, `shouldUseAppShellSheetInspector(forceMobile, windowWidth?)`, `appShellLook({ sidebarWidth?, sidebarCollapsed?, inspectorWidth?, inspectorOpen?, maxWidth?, padded?, contained?, mobile?, style? })`.
- Look members: `axis`, `mobile`, `sidebarWidth`, `inspectorWidth`, `inspectorOpen`, `rootStyle`, `sidebarStyle`, `sidebarHeaderStyle`, `sidebarHeaderInnerStyle`, `sidebarScrollStyle`, `sidebarFooterStyle`, `mainColumnStyle`, `headerBarStyle(withTrigger)`, `headerContentStyle`, `mainStyle`, `inspectorStyle(open)`, `inspectorInnerStyle`, `inspectorHeaderStyle`, `inspectorTitleStyle`, `inspectorScrollStyle`, `mobileHeaderStyle`, `mobileTitleBlockStyle`, `mobileTitleStyle`, `mobileSubtitleStyle`, `mobileSlotStyle`, `iconButtonStyle`, `iconButtonHoverStyle`, `iconButtonFocusVisibleStyle`, `closeButtonStyle`, `closeButtonHoverStyle`, `closeButtonFocusVisibleStyle`, `sheetBodyStyle`, `sheetHeaderStyle`, `sheetSidebarStyle`, `sheetFooterStyle`, `sheetInspectorBodyStyle`, `shadowCard`.
- `packages/tone/src/ui/app-shell.tsx` additionally exports `ToneAppShell`, `ToneAppShellProps`, alias `AppShell` / `AppShellProps`, default export, and re-exports the constants, helpers and types above.

## Verification

- Component tests `tests/components/app-shell.test.tsx` (4 NSH tests): look helpers (constants, breakpoints, widths, labels, styles); desktop (sidebar, header, main well, inspector open and close); mobile (header, sidebar sheet, inspector sheet, tab bar and back); dark scheme.
- Screenshots: `docs/screenshots/app-shell/light.png`, `dark.png` (800×460); full gallery `docs/screenshots/gallery/{light,dark}.png` (1100×45660).
- Demo: `gallery/src/demos/app-shell.tsx` ("App shell": contained frame with sidebar nav, header, main, inspector with Hide / Show toggle and close, Run action log; prefix `demo-ash-`), gallery card in `gallery/App.tsx`; focused test in `gallery/App.test.tsx`.
- Docs: `docs-site/src/content/api/app-shell.{zh,en}.md`.
