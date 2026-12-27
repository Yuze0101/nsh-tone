---
title: Navigation Menu
description: "ToneNavigationMenu — Tone UI's top navigation menu (bucket C: MenuBar/Sheet): a `role=\"navigation\"` horizontal list of 32pt triggers/links (12pt horizontal padding, 4pt gap, md 10pt corners, 14pt medium secondary labels turning ink on hover/open) with a shared hover pill that travels between items via NSH `sharedElement` + Tone's snappy spring (520/38/0.9); panel triggers add a 13pt faint ChevronDown that turns 180° over 160ms and fill `tone-bg-selected` while open; every panel anchors an NSH `HoverCard` (openDelay 60ms / closeDelay 160ms) with the floating glass surface (lg 16pt corners, 1pt edge, 8pt padding, scroll viewport capped at min(360, viewportHeight − 96)); content is a 280pt single-column or 460pt two-column link grid (640pt breakpoint, `columns=2` or more than 3 links): 16pt muted icon + 14pt medium ink title + optional badge (12pt muted, `subtle` fill, 6×2pt padding, 6pt corners, 1pt `tone-border`) + 14pt muted description (1.625 leading); popups enter over 180ms on the out curve (bottom −4pt/0.95, top/left/right ±4pt/0.96) and exit over 110ms on the exit curve, content fades 180ms and shifts 220ms from ±14pt; reduced motion fades 120ms only, instant cuts; keyboard Left/Right/Home/End move top-level focus and switch open panels, Up/Down/Home/End move between links, ArrowDown/Up on a trigger opens it and focuses the first/last link, Escape closes and returns focus, Tab closes a panel; English / Chinese accessible name (`Main navigation` / `主导航`)."
order: 109
group: core
---

# Navigation Menu

`ToneNavigationMenu` is Tone's **top navigation menu**: a `role="navigation"`
landmark holding a horizontal list of top-level items that are either plain
links/buttons or panel triggers. Triggers and links share a sliding hover pill;
a panel is a floating glass card anchored to its trigger containing a one- or
two-column link grid or custom TSX content. On desktop the pointer resting on
a trigger opens the panel, moving into the panel keeps it open, moving to
another trigger switches immediately, and leaving or pressing outside /
Escape closes it; pressing a trigger toggles its panel.

Tone's implementation uses Base UI's `NavigationMenu` (Root / List / Item /
Trigger / Content / Viewport / Portal / Positioner) plus a `motion/react`
`layoutId` hover pill. NSH has no DOM portals, `ResizeObserver` or shared
layout animation: the component carries the horizontal navigation root
(`role="navigation"`) and list row on NSH `Scroll`, wraps every panel trigger
in an `nsh/base` `HoverCard` (native pointer-rest / leave delays, anchored
placement, outside-press and Escape cancel), moves the shared hover pill
between items with NSH `sharedElement` / `sharedTransition`, animates
directional panel content with `createMotion` channels, renders safe hrefs as
`nsh/base` `Link` and everything else as `Button`.

## Layout and geometry

| Element | Value |
|---|---|
| root (`role="navigation"`) | horizontal `Scroll` (`scrollbar={false}`, `bounces={false}`), `position: relative`, `maxWidth 100%`, `minWidth 0`, `alignSelf: flex-start`, height from content; accessible name from `aria-label` / `ariaLabel` / `accessibilityLabel`, else localized `Main navigation` / `主导航` |
| list row (`role="list"`) | row, centered, gap `NAVIGATION_MENU_ITEM_GAP = 4pt`; leaving the row clears the hover pill |
| top-level item | `position: relative; flexShrink: 0` per item; a panel item wraps a `triggerWrap` (where `HoverCard` anchors and listens) around its trigger `Button`; plain items are a `Link` (safe href, not `#`) or a `Button` |
| top-level trigger / link | height `controlHSm` (32pt default; touch widens the hit area to 44pt with hit-slop), 12pt horizontal padding, `md` 10pt corners (`borderCurve: continuous`), transparent fill; open trigger fills `tone-bg-selected`; pressed `scale 0.98`; keyboard focus ring `focusRing()`; transitions from `pressTransition` (transform / background-color / color, 110ms out) |
| top-level label | 14pt / 500, `tone-ink-secondary` initially, `tone-ink` on hover or open (110ms color transition), single line; panel triggers add a 4pt-gap 13pt `chevron-down` (not tinted `tone-ink`: tint `tone-ink-faint`, 1.5 stroke, `absoluteStrokeWidth`) that rotates 180° over 160ms while open |
| hover pill | absolute fill of the trigger / link (`inset 0`, `zIndex 0`), `md` 10pt corners, `tone-bg-hover` fill, `pointerEvents: none`, content layer `zIndex 1`; in full motion it travels between items through a `sharedElement` key + `sharedTransition` spring `{ type: "spring", stiffness: 520, damping: 38, mass: 0.9 }`; reduced / instant modes render it without the shared element |
| panel host | `HoverCard`: `openDelay 60ms`, `closeDelay 160ms`, `placement = side` (default `bottom`), `align` (default `start`), `offset = sideOffset` (default 8pt), `margin = NAVIGATION_MENU_COLLISION_PADDING 12pt`; max popup width `max(0, viewportWidth − 16pt)` |
| panel surface | `glassSurfaceLook("floating")` (glass fill + glass edge + backdrop blur + floating shadow), overridden to `lg` 16pt corners, `borderCurve: continuous`, 1pt border, `maxWidth = viewportWidth − 16pt` |
| scroll body | vertical `Scroll` (`scrollbar={false}`, `bounces={false}`) capped at `min(360, viewportHeight − 96pt)` (floored at 0); a links panel's width is grid width + 8pt content padding each side |
| links grid | width `min(wide ? 460 : 280, viewportWidth − 32pt)`; `wide = columns === 2 || links.length > 3`; columns: `wide && viewportWidth >= 640` uses two `repeat(2, minmax(0, 1fr))` columns, else one; 4pt gap; with two columns each is `(gridWidth − 4) / 2` |
| link row | row, `alignItems: flex-start`, 10pt gap, 10pt padding, 100% width, concentric corners `min(lg, max(lg − 8, sm))` (8pt default), transparent fill; hover `tone-bg-hover` (110ms color transition); keyboard focus ring `focusRing()`; no press scale |
| link icon | optional, 16pt (strings render a 16pt ToneIcon by `ToneIconName`, or pass JSX), 2pt top margin, `flexShrink 0`, tint `tone-ink-muted` |
| link text column | `flexGrow/Shrink 1`, `minWidth 0`, 2pt gap; title row `flexDirection: row`, centered, 6pt gap, `minWidth 0`; title 14pt / 500 `tone-ink`, single-line truncated; badge `flexShrink 0`, row centered, `sm` 6pt corners, 1pt `tone-border` edge, `tone-bg-subtle` fill, 6pt horizontal / 2pt vertical padding, 12pt / 500 `tone-ink-muted` text (line height `12×1.35`); description 14pt `tone-ink-muted`, line height `14×1.625 = 22.75pt` |
| custom content | when `content` is set it renders as-is inside the 8pt content padding (no link grid; the panel width follows the content) |

## Opening, switching and closing

- **Pointer rest**: after the pointer enters a trigger wrapper, `HoverCard` waits `openDelay = 60ms` then emits `onOpenChange({ open: true, reason: "hover" })`, which records the open item.
- **Instant switch**: when a panel is already open, entering another panel trigger switches immediately (reason `"hover"`): the old panel exits while the new one enters; moving from the trigger into its panel is kept open by `HoverCard`; leaving both closes after `closeDelay = 160ms`.
- **Press toggle**: the trigger button's `onPress` toggles between open and closed (reason `"triggerPress"`); focus stays on the button after closing.
- **Plain items**: a safe top-level href (not `#`) renders a `Link` (`openWith="system"`, pressing calls `onSelect`); otherwise a `Button` (pressing calls `onSelect`); neither emits open-change callbacks. Hovering a plain item only moves the hover pill; if a panel is open it closes it (reason `"hover"`).
- **Panel links**: safe hrefs render a `Link`, otherwise a `Button`; pressing calls `link.onSelect`, closes the panel (reason `"select"`) and returns focus to the trigger after the exit. `href="#"` behaves as a button. Buttons inside custom content do not auto-close the panel (the content or outside press / Escape closes it).
- **Outside press / Escape**: handled by `HoverCard`'s native cancel (reason `"pressOutside"` / `"cancel"`); after Escape closes a panel, the component returns focus to that trigger in `onClose`. With controlled `openItemId`, `onOpenChange` is still reported but the parent's value wins.
- **Switch direction**: opening item B while A was open records `activationDirection` (`"right"` when B is to the right of A, `"left"` to the left, `"none"` when opening from closed) for the new panel's content shift.

## Keyboard and focus

- Every top-level item is a Tab stop (no roving tabindex: NSH's `focusable={false}` prevents programmatic focus, so all top-level items are stops).
- With focus on a top-level item:
  - `ArrowLeft` / `ArrowRight`: move focus cyclically among top-level items; `Home` / `End`: first / last item. When a panel is open, moving focus to a newly focused panel item switches the open panel to it (reason `"focus"`), while moving to a panel-less item closes it.
  - `ArrowDown` / `ArrowUp`: if the item has a panel, open it (when not yet open, reason `"focus"`) and once mounted move focus into the first / last link; panel-less items ignore the key.
  - `Enter` / `Space`: native `Button` / `Link` activation fires `onPress` (toggle or select).
  - `Escape`: closes the open panel (reason `"cancel"`) and returns focus to the trigger; `Tab`: closes an open panel and lets native Tab move focus on.
- With focus inside panel content (the panel content intercepts keys so they do not bubble to top-level navigation):
  - `ArrowDown` / `ArrowUp` cycle focus between panel links; `Home` / `End` focus the first / last link; `Enter` / `Space` activate the focused link or button.
  - `Escape`: closes the panel and returns focus to the trigger.
  - `Tab`: `Shift+Tab` on the first link or `Tab` on the last closes the panel and returns focus to the trigger first so the default Tab order continues; other Tabs move between links normally.
- Focus return: after a close that should return focus (Escape or selecting a link) the component sets `pendingRefocus` and in `HoverCard`'s `onClose` (after the exit) calls the trigger's `focus()`, so focus is not lost with the unmounting popup content.
- Programmatic focus into a newly opened panel uses a timer starting at 16ms with up to four retries until the lazily mounted link refs exist, avoiding races with a just-finished `ArrowRight` focus request.

## Motion

| Phase | Behavior |
|---|---|
| panel enter (full motion) | transitions `opacity, transform` over 180ms on `cubic-bezier(0.23, 1, 0.32, 1)`; start state `opacity 0` plus a side-aware shift / scale: `bottom` → `translateY(-4px) scale(0.95)`, `top` → `translateY(4px) scale(0.96)`, `left` → `translateX(4px) scale(0.96)`, `right` → `translateX(-4px) scale(0.96)` |
| panel exit (full motion) | the same end transform + `opacity 0` over 110ms on `cubic-bezier(0.4, 0, 1, 1)`; `onClose` fires after exit |
| content switch (full motion) | the new panel content fades in from `opacity 0` over 180ms (out curve) while translating from `+14pt` (switching right / `"right"`) or `-14pt` (`"left"`) to 0 over 220ms (out curve); opening from closed does not shift |
| reduced motion | panel fades `opacity` only over 120ms in / out (no scale or shift); content appears at rest; the hover pill moves without a shared element |
| instant | transition duration 0ms; panel and content snap to their end states |
| other | top-level label / trigger colors 110ms; ChevronDown rotation 160ms; hover pill shared-element spring 520 / 38 / 0.9; press scale 0.98 |

`createMotion()` channels drive content opacity and `translateX`; `Easing.bezier` uses the Tone motion schema's out curve points.

## Accessibility and locale

- The root is a `role="navigation"` landmark whose default name is `Main navigation` / `主导航` by locale; the inner row is `role="list"`; top-level triggers are `Button`s with `accessibilityLabel`, `expanded` and `hasPopup`, plain links use the `link` role and buttons the `button` role; the panel links grid is `role="list"`.
- Triggers, plain items and panel links have the keyboard focus double ring (`focusRing()`); press scale and disabled states come from the base components.
- `locale` starting with `zh` makes `resolveNavigationMenuLabel` Chinese, else English; defaults to NSH's `locale()`.
- The popup is a non-modal overlay that does not lock the background; outside press and Escape dismiss it; triggers and links get the 44pt touch hit-slop.

## API — ToneNavigationMenu

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` | `ReadonlyArray<ToneNavigationMenuItem>` | — | Top-level items and their dropdown groups |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Side of the trigger the panel goes on (HoverCard flips when no room) |
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alignment along that side |
| `sideOffset` | `number` | `8` | Gap between trigger and panel (pt) |
| `ariaLabel` | `string` | localized default | Navigation landmark accessible name (Tone prop) |
| `"aria-label"` | `string` | — | Tone's raw ARIA spelling, taking precedence |
| `accessibilityLabel` | `string` | — | NSH alias |
| `locale` | `string` | NSH `locale()` | Name language (`zh*` Chinese) |
| `className` / `class` | `string` | — | Extra classes on the root Scroll |
| `style` | `Live<ViewStyle \| undefined>` | — | Extra root style over the look (NSH extension) |
| `testID` | `string` | — | Root test ID; derived IDs below |
| `defaultOpenItemId` | `string \| null` | `null` | Initial open item when uncontrolled (NSH extension, handy for pinned demos / shots) |
| `openItemId` | `string \| null` | — | Controlled open item (NSH extension); when provided the parent owns it |
| `onOpenChange` | `(e: { itemId: string; open: boolean; reason: OpenChangeReason }) => void` | — | Panel opened / closed callback (NSH extension); `reason` is `"hover"` / `"triggerPress"` / `"pressOutside"` / `"cancel"` / `"select"` / `"focus"` etc. |

`ToneNavigationMenuItem`:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Stable identifier used for open state and focus return |
| `label` | `string` | Top-level visible text and accessible name |
| `href` | `string` | Optional safe link: a safe href other than `#` renders a `Link`, else a `Button`; without `links` / `content` it is a plain top-level item |
| `onSelect` | `() => void` | Plain top-level item press callback |
| `links` | `ReadonlyArray<ToneNavigationLinkItem>` | Dropdown link grid; alternative to `content` (`content` wins) |
| `content` | `JSX.Element` | Custom panel content (rendered as-is with 8pt padding) |
| `columns` | `1 \| 2` | Requests the wide two-column grid (`2`; also automatic when `links.length > 3`) |

`ToneNavigationLinkItem`:

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Optional identifier |
| `title` | `string` | Title text; also the link / button accessible name |
| `href` | `string` | Optional safe link (`Link`, `openWith="system"`), else a `Button` |
| `description` | `string` | Optional description (14pt muted, 1.625 leading) |
| `icon` | `JSX.Element \| ToneIconName` | Optional icon; strings render a 16pt ToneIcon, or pass JSX |
| `badge` | `string` | Optional badge text |
| `onSelect` | `() => void` | Selection callback (called on link or button press, then the panel closes) |

Aliases: `ToneNavigationMenu` (also default export), `NavigationMenu`, `ToneNavigationMenuItem` / `NavigationMenuItem`, `ToneNavigationLinkItem` / `NavigationLinkItem`, `ToneNavigationMenuProps` / `NavigationMenuProps`, `ToneNavigationMenuSide` / `NavigationMenuSide`, `ToneNavigationMenuAlign` / `NavigationMenuAlign`.

## testIDs

| Suffix (prefixed by `testID`) | Element |
|---|---|
| (`testID` itself) | root horizontal `Scroll` (`role="navigation"`) |
| `-list` | horizontal list row (`role="list"`) |
| `-item-${index}` | outer view of the `index`th top-level item |
| `-trigger-wrap-${index}` | `HoverCard` trigger wrapper for panel items (panel items only) |
| `-trigger-${index}` | panel trigger button; `-label-${index}` text; `-chevron-${index}` 13pt icon container |
| `-link-${index}` | panel-less `Link` or `Button`; `-label-${index}` text |
| `-hover` | shared hover pill (one at a time) |
| `-panel-scroll-${index}` | vertical `Scroll` inside the panel |
| `-panel-${index}` | panel content view (8pt padding, keyboard listener) |
| `-panel-body-${index}` | directional motion wrapper (`createMotion` opacity / translate) |
| `-panel-custom-${index}` | custom content container (only with `content`) |
| `-panel-grid-${index}` | links grid (`role="list"`) |
| `-panel-item-${index}-${linkIndex}` | grid cell wrapper |
| `-panel-link-${index}-${linkIndex}` | link row `Link` / `Button`; `-panel-link-icon-`, `-panel-link-title-`, `-panel-link-badge-`, `-panel-link-desc-` follow the same suffix pattern |

## look exports and pure helpers

`packages/tone/src/looks/navigation-menu.ts`:

- Constants: `NAVIGATION_MENU_OPEN_DELAY 60`, `NAVIGATION_MENU_CLOSE_DELAY 160`, `NAVIGATION_MENU_SIDE_OFFSET 8`, `NAVIGATION_MENU_COLLISION_PADDING 12`, `NAVIGATION_MENU_ITEM_GAP 4`, `NAVIGATION_MENU_ITEM_PX 12`, `NAVIGATION_MENU_CHEVRON_SIZE 13`, `NAVIGATION_MENU_CHEVRON_ROTATE_MS 160`, `NAVIGATION_MENU_POPUP_OPACITY_MS 160`, `NAVIGATION_MENU_POPUP_TRANSFORM_MS 180`, `NAVIGATION_MENU_POPUP_EXIT_MS 110`, `NAVIGATION_MENU_REDUCED_MS 120`, `NAVIGATION_MENU_CONTENT_OPACITY_MS 180`, `NAVIGATION_MENU_CONTENT_SHIFT_MS 220`, `NAVIGATION_MENU_CONTENT_OFFSET 14`, `NAVIGATION_MENU_PANEL_PADDING 8`, `NAVIGATION_MENU_NARROW_GRID_WIDTH 280`, `NAVIGATION_MENU_WIDE_GRID_WIDTH 460`, `NAVIGATION_MENU_GRID_GAP 4`, `NAVIGATION_MENU_TWO_COLUMN_BREAKPOINT 640`, `NAVIGATION_MENU_MAX_PANEL_HEIGHT 360`, `NAVIGATION_MENU_HEIGHT_MARGIN 96`, `NAVIGATION_MENU_VIEWPORT_LESS 32`, `NAVIGATION_MENU_POPUP_LESS 16`, `NAVIGATION_MENU_LINK_GAP 10`, `NAVIGATION_MENU_LINK_PAD 10`, `NAVIGATION_MENU_LINK_ICON 16`, `NAVIGATION_MENU_LINK_ICON_TOP 2`, `NAVIGATION_MENU_TITLE_GAP 6`, `NAVIGATION_MENU_BADGE_PAD_X 6`, `NAVIGATION_MENU_BADGE_PAD_Y 2`, `NAVIGATION_MENU_DESCRIPTION_LEADING 1.625`, `NAVIGATION_MENU_HOVER_SPRING`.
- Pure helpers: `resolveNavigationMenuLabel`, `isNavigationMenuWide`, `resolveNavigationMenuGridWidth`, `resolveNavigationMenuColumns`, `resolveNavigationMenuPanelWidth`, `resolveNavigationMenuMaxWidth`, `resolveNavigationMenuMaxHeight`, `resolveNavigationMenuPopupTransform`.
- `navigationMenuLook(options?)` returns `axis`, `rootStyle`, `rowStyle`, `itemStyle`, `triggerWrapStyle`, `triggerStyle(open)`, `triggerActiveStyle`, `focusVisibleStyle`, `hitSlop`, `triggerContentStyle`, `labelStyle(open, hovered)`, `chevronStyle(open)`, `chevronTint`, `hoverPillStyle`, `pillMotion`, `sharedSpring`, `popupStyle(side, viewportWidth)`, `popupStartingStyle(side)`, `popupEndingStyle(side)`, `scrollStyle(viewportHeight, panelWidth?)`, `contentStyle(panelWidth?)`, `gridStyle(wide, viewportWidth)`, `gridItemStyle`, `linkRowStyle`, `linkRowHoverStyle`, `linkRowFocusVisibleStyle`, `linkIconStyle`, `linkIconTint`, `linkBodyStyle`, `linkTitleRowStyle`, `linkTitleStyle`, `linkBadgeStyle`, `linkBadgeTextStyle`, `linkDescriptionStyle` and `motion`.

## Measurements

- `tests/components/navigation-menu.test.tsx` 4/4 pass: helpers/constants (labels, wide/narrow grid and columns, panel widths, max width/height, four-side transforms); render & interaction (navigation / list / item roles, 32pt trigger, label color, default-open zh top menu alignment and Escape cancel, plain-link hover pill and restore, hover-open trigger with `selected` fill and hover pill, 476/460/228 two-column panel geometry, icon/title/badge/description styles and gaps, switching triggers closes the old panel and opens the 296/280 single-column panel, link roles and select-close, custom content panel at 236pt, plain button items, controlled `openItemId` hover switch / leave close / press toggle); dark + reduced motion (hover `#ffffff11`, selected `#ffffff1a`, ink `#fafafaff`, muted `#b4b4baff`, badge `#121213ff` with `#262629ff` borders); keyboard (Tab in, Enter open, Escape cancel and focus return, Enter reopen, Right switch, ArrowDown first link, End last link and select, ArrowUp opens and focuses the last link, Escape inside a panel, Home navigation and Tab panel close).
- Light assertions: hover `#09090b0a`, selected `#09090b0f`, secondary `#323236ff`, ink `#09090bff`, muted `#505056ff`, badge fill `#fafafaff` / border `#e8e8ebff` / corners `[6,6,6,6]`, description line height `22.75`.
- Screenshots: `docs/screenshots/navigation-menu/{light,dark}.png` (760×330, web target, `locale="en"`, `defaultOpenItemId="system"`) show the open two-column glass panel, selected trigger and link grid; the gallery gains a Navigation Menu card (new row below the Signature Pad / Tour row).
- Gallery heights updated: headless 20475 → 20682 (footer y 20428 → 20635); web 19601 → 19810 (footer y 19559 → 19768); gallery light/dark 1100×19810 recaptured and bottom-cropped for inspection; `gallery/App.test.tsx` adds a Navigation Menu demo test opening both panels and reporting selections. look-guard 3/3, audit 436 files 0 violations.

## Differences from Tone

- **Foundation**: Tone uses Base UI `NavigationMenu`'s single shared Portal / Positioner / Viewport and a `motion/react` `layoutId`; NSH mounts one `nsh/base` `HoverCard` per panel trigger, each anchoring and positioning its own popup (`margin 12pt`, `maxWidth = viewportWidth − 16pt`) with no shared, resizing Viewport across panels; on a switch the old panel exits over 110ms while the new one enters.
- **Directional content switch**: Tone cross-fades the outgoing and incoming content inside the shared viewport with the `activationDirection` shift; NSH only animates the incoming panel's content (180ms opacity + 220ms ±14pt shift to 0) while the old panel exits with its popup.
- **Hover pill**: Tone animates a `motion.span layoutId` layout spring; NSH pairs the pill across items with `sharedElement` + `sharedTransition` (snappy `{520,38,0.9}`), disabling the shared animation under reduced / instant motion where the pill simply appears. Because NSH pairs views, the pill is an absolute fill view inside each item rather than a separately measured floating layer.
- **Focus and Tab order**: Tone / Base UI's NavigationMenu uses roving tabindex (one Tab stop); NSH's `focusable={false}` prevents `.focus()`, so every top-level item is a Tab stop and Left/Right/Home/End provide roving-style movement. Focus enters links programmatically with `.focus()` and is restored through `HoverCard.onClose` (HoverCard itself keeps no focus).
- **Pointer delays**: Tone / Base UI handles hover and skip delays internally; NSH uses `HoverCard`'s `openDelay 60ms` / `closeDelay 160ms` plus an immediate switch when entering another trigger.
- **Key bindings**: Tone / Base UI implements its keyboard behavior internally; NSH implements top-level and panel navigation with `onKeyDown` on the list row and panel content (guarding panel events from bubbling into top-level navigation with `panelFocusIndex`), pairing `HoverCard`'s native cancel with focus return in `onClose`.
- **Motion durations**: NSH popup transitions accept one `transitionDuration`, so opacity and transform share 180ms (Tone uses opacity 160ms / transform 180ms); exit shares 110ms. Reduced motion fades 120ms only and cancels content shifts. Tone's `.tone-nav-popup` declares `--popup-width/--popup-height` variables without an actual size transition; NSH lays the panel out at its content width directly.
- **Panel surface**: Tone relies on `tone-glass-floating` classes and Tailwind borders; NSH expands `glassSurfaceLook("floating")` directly and overrides the `lg` radius and 1pt border, with blur/gradient from the theme finishes.
- **Custom content and extensions**: Tone's `content` is expected to contain `NavigationMenu.Link`s so selection auto-closes; NSH `content` is plain JSX and the panel does not auto-close. NSH adds `testID`, `style`, `class`, `accessibilityLabel`, `defaultOpenItemId`, controlled `openItemId` and `onOpenChange`; link `icon` also accepts a `ToneIconName` string (16pt ToneIcon); the safe href rules reuse `sanitizeBreadcrumbHref` (strip control characters, allow `#`, `?`, relative/root paths and http/https/mailto/tel, drop the rest; `#` is a button).
- **No DOM details**: there are no `data-popup-open` / `data-activation-direction` attributes and no `ResizeObserver`; placement comes from HoverCard's positioner and responsive width from `windowSize()`; triggers keep their 32pt height on touch and reach 44pt through hit-slop.
