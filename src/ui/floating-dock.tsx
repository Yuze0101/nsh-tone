/**
 * ToneFloatingDock — Tone UI's floating glass capsule dock on NSH `nsh/base`
 * `Tabs`/`Tab`, `Input`, `Tooltip` and `Button` (catalog "Floating Dock" 悬浮栏,
 * registry item `mobile`, source module `mobile.tsx`, bucket A: View).
 *
 * A `fit-content` wrapping row at `zIndex: tone-z-dock` (40) holding:
 *  - the navigation capsule (`role="navigation"`, floating `popover` paper,
 *    1pt border, popover shadow, pill corners, 6pt padding, `overflow: visible`)
 *    with a `role="tablist"` `Tabs` list (2pt gap): 44pt-min tabs with a 16pt
 *    icon slot, an optional badge (6pt `tone-accent` dot for `true`; 18pt-min
 *    `tone-accent-solid` count pill with `on-accent` 12/600 tabular text and
 *    `99+` past 99) and, when `showLabels` (default true), a 13pt nowrap label
 *    (600 ink active / 500 secondary inactive). The active pill is the Tabs
 *    indicator: solid paper (`surface` light / `elevated` dark, 1pt border,
 *    `shadowXs`, pill corners) traveling natively on the snappy spring. With
 *    `showLabels={false}` each tab carries a Tone tooltip bubble (`popover`,
 *    1pt `tone-border`, 6pt corners, `shadowMd`, 12pt popover-foreground text).
 *    Enabled inactive tabs show a `tone-hover` fill on hover; disabled tabs dim
 *    to 0.45 and take no presses. Arrow keys / Home / End rove and select
 *    (automatic activation, RTL-aware); `onChange(id)` fires for a new id only.
 *  - when `searchable`, a morphing search capsule (`popover` paper, border,
 *    popover shadow, pill corners, 6pt padding, 56pt min height) whose 44pt
 *    inner row is 44pt wide closed (44pt round `search` button, 16pt ink glyph)
 *    and 220pt wide open: the button narrows to 34pt with a muted glyph, and
 *    the fields row (grow, ≥186pt, 4pt gap) holds a transparent Input (16pt
 *    zoom-safe under 640pt, caption 14pt above; ink text, faint placeholder,
 *    accent caret) and a 44pt round close button (13pt `x`, muted → ink on
 *    hover). Opening focuses the input at once and lets the fields row enter
 *    (opacity 0 + x −6pt → opacity 1, gentle spring 370ms; reduced motion
 *    opacity in 120ms; instant cuts); Escape, the close button or the app
 *    closing it fades and slides the fields out over 110ms exit (reduced
 *    120ms; instant 0ms) before unmounting, clearing the query. Both buttons
 *    press-scale to 0.95 under full motion.
 *  - the caller's optional `trailingAction`.
 *
 * NSH deviations: the dock is a `View` row with `Tabs`/`Tab` instead of
 * `<nav><button role="tab">` and `motion.span layoutId` pills; the pointer
 * drag-to-scrub of the pill, the velocity glide bloom and the cursor glint on
 * the active pill are not replicated (select by press / keyboard; the pill
 * travels natively); `tooltip` uses NSH `Tooltip` on icon-only tabs in place of
 * Tone's `ToneTooltipProvider` ("touch shows only when pinned" is the same);
 * no selection haptic (the library does not import `nsh/mobile`, TONE-024);
 * no `data-tone-glass-*` attributes; disabled opacity 0.45 (audit floor)
 * instead of 40%; `class` / `className` / `testID` / `style` / `navStyle` /
 * `searchStyle` are NSH additions.
 */
import { cleanup, effect, keymap, signal, Text, untracked, View, windowSize, type InputRef, type JSX, type KeyEvent, type ViewStyle } from "nsh";
import { Button, Input, Tab, Tabs, Tooltip } from "nsh/base";
import { useLiquidPill } from "./liquid-pill";
import {
  FLOATING_DOCK_ICON_SIZE,
  FLOATING_DOCK_ICON_SLOT,
  FLOATING_DOCK_SEARCH_BTN_H,
  FLOATING_DOCK_SEARCH_CLOSE_ICON,
  FLOATING_DOCK_SEARCH_ICON,
  floatingDockLook,
  resolveFloatingDockBadge,
  type FloatingDockItemState,
  type FloatingDockSearchPhase,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon, type ToneIconName } from "../icons";

export {
  FLOATING_DOCK_BADGE_DOT_END,
  FLOATING_DOCK_BADGE_DOT_SIZE,
  FLOATING_DOCK_BADGE_DOT_TOP,
  FLOATING_DOCK_BADGE_END,
  FLOATING_DOCK_BADGE_FONT_SIZE,
  FLOATING_DOCK_BADGE_FONT_WEIGHT,
  FLOATING_DOCK_BADGE_HEIGHT,
  FLOATING_DOCK_BADGE_MAX,
  FLOATING_DOCK_BADGE_MIN_WIDTH,
  FLOATING_DOCK_BADGE_PAD_X,
  FLOATING_DOCK_BADGE_TOP,
  FLOATING_DOCK_BORDER_WIDTH,
  FLOATING_DOCK_DISABLED_OPACITY,
  FLOATING_DOCK_ICON_SIZE,
  FLOATING_DOCK_ICON_SLOT,
  FLOATING_DOCK_ITEM_GAP,
  FLOATING_DOCK_ITEM_MIN_HEIGHT,
  FLOATING_DOCK_ITEM_MIN_WIDTH,
  FLOATING_DOCK_ITEM_MIN_WIDTH_COMPACT,
  FLOATING_DOCK_ITEM_PAD_X,
  FLOATING_DOCK_ITEM_PAD_X_COMPACT,
  FLOATING_DOCK_ITEM_PAD_Y,
  FLOATING_DOCK_LABEL_LINE_HEIGHT,
  FLOATING_DOCK_LABEL_SIZE,
  FLOATING_DOCK_LABEL_WEIGHT,
  FLOATING_DOCK_LABEL_WEIGHT_ACTIVE,
  FLOATING_DOCK_LIST_GAP,
  FLOATING_DOCK_NAV_GAP,
  FLOATING_DOCK_NAV_PAD,
  FLOATING_DOCK_PRESS_SCALE,
  FLOATING_DOCK_RADIUS,
  FLOATING_DOCK_REDUCED_MS,
  FLOATING_DOCK_SEARCH_BTN_H,
  FLOATING_DOCK_SEARCH_BTN_OPEN_W,
  FLOATING_DOCK_SEARCH_CLOSE_BTN,
  FLOATING_DOCK_SEARCH_CLOSE_ICON,
  FLOATING_DOCK_SEARCH_CLOSED_W,
  FLOATING_DOCK_SEARCH_EXIT_MS,
  FLOATING_DOCK_SEARCH_FIELDS_GAP,
  FLOATING_DOCK_SEARCH_FIELDS_MIN_W,
  FLOATING_DOCK_SEARCH_FIELDS_PE,
  FLOATING_DOCK_SEARCH_FIELDS_TRAVEL,
  FLOATING_DOCK_SEARCH_ICON,
  FLOATING_DOCK_SEARCH_INNER_H,
  FLOATING_DOCK_SEARCH_MIN_HEIGHT,
  FLOATING_DOCK_SEARCH_OPEN_MS,
  FLOATING_DOCK_SEARCH_OPEN_W,
  FLOATING_DOCK_SEARCH_PAD,
  FLOATING_DOCK_SEARCH_ZOOM_SAFE_FONT,
  FLOATING_DOCK_TRANSITION_MS,
  FLOATING_DOCK_WIDE_BREAKPOINT,
  FLOATING_DOCK_WRAP_GAP,
  FLOATING_DOCK_WRAP_GAP_WIDE,
  floatingDockLook,
  resolveFloatingDockBadge,
  resolveFloatingDockCloseLabel,
  resolveFloatingDockLabel,
  resolveFloatingDockSearchFontSize,
  resolveFloatingDockSearchMotion,
  resolveFloatingDockSearchPlaceholder,
  resolveFloatingDockWide,
} from "../looks";
export type {
  FloatingDockBadgeState,
  FloatingDockItemState,
  FloatingDockLookOptions,
  FloatingDockSearchPhase,
} from "../looks";

export interface ToneFloatingDockItem {
  /** Stable tab id reported by `onChange`. */
  id: string;
  /** Visible label (also the reader name and the icon-only tooltip). */
  label: string;
  /** Bundled Lucide icon name or a custom icon node rendered in the 16pt icon slot (string names are tinted by the bar). */
  icon?: ToneIconName | JSX.Element | JSX.Element[];
  /** `true`: an accent dot; a positive number: a count pill (`99+` past 99). */
  badge?: number | boolean;
  /** Disabled tab: dimmed to 0.45, not focusable, takes no presses. */
  disabled?: boolean;
}

export interface ToneFloatingDockProps {
  /** Tabs in order. */
  items: ReadonlyArray<ToneFloatingDockItem>;
  /** Controlled selected tab id. */
  activeId: string;
  /** Called with the newly selected tab id. */
  onChange: (id: string) => void;
  /** Attach the morphing search capsule beside the navigation capsule. */
  searchable?: boolean;
  /** Controlled open state of the search capsule. */
  searchOpen?: boolean;
  /** Called when the search capsule opens or closes. */
  onSearchOpenChange?: (open: boolean) => void;
  /** Controlled query text. */
  searchValue?: string;
  /** Called with the query text as it changes (empty when cleared). */
  onSearchChange?: (value: string) => void;
  /** Search placeholder (default 搜索... / Search...). */
  searchPlaceholder?: string;
  /** Show 13pt text labels beside the icons (default true); `false` leaves icon-only tabs with tooltips. */
  showLabels?: boolean;
  /** Trailing action rendered after the navigation (and search) capsule. */
  trailingAction?: JSX.Element | JSX.Element[];
  /** Reader name of the navigation landmark (default 悬浮导航栏 / Floating navigation dock). */
  ariaLabel?: string | null;
  /** Locale for built-in copy and RTL mirroring. */
  locale?: string;
  /** Extra classes on the outer dock row. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID on the outer row; suffixes listed in the docs. */
  testID?: string;
  /** Extra style on the outer row merged last. */
  style?: ViewStyle;
  /** Extra style on the navigation capsule merged last. */
  navStyle?: ViewStyle;
  /** Extra style on the search capsule merged last. */
  searchStyle?: ViewStyle;
}

/**
 * ToneFloatingDock: floating glass capsule dock with icon/label tabs, badges,
 * a morphing search capsule and a trailing action slot.
 */
export function ToneFloatingDock(props: ToneFloatingDockProps): JSX.Element {
  const controlled = (): boolean => props.searchOpen !== undefined;
  const internal = signal(!!props.searchOpen);
  const wantOpen = (): boolean => (controlled() ? !!props.searchOpen : internal());
  const phase = signal<FloatingDockSearchPhase>(wantOpen() ? "shown" : "hidden");
  const fieldsMounted = signal(wantOpen());
  const query = signal(props.searchValue ?? "");
  const hoveredClose = signal(false);
  let phaseTimer: ReturnType<typeof setTimeout> | undefined;
  let focusPending = false;
  let inputRef: InputRef | null = null;

  const look = floatingDockLook({
    showLabels: () => props.showLabels,
    locale: () => props.locale,
    ariaLabel: () => props.ariaLabel ?? undefined,
    searchPlaceholder: () => props.searchPlaceholder,
    searchOpen: () => wantOpen(),
    style: () => props.style,
    navStyle: () => props.navStyle,
    searchStyle: () => props.searchStyle,
  });

  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const tabId = (id: string) => (props.testID ? `${props.testID}-tab-${id}` : undefined);
  const currentQuery = (): string => (props.searchValue !== undefined ? props.searchValue : query());
  const setQuery = (next: string) => {
    if (props.searchValue === undefined) query.set(next);
    props.onSearchChange?.(next);
  };
  const setOpen = (next: boolean, shouldFocus = false) => {
    if (next === wantOpen()) {
      if (next && shouldFocus) focusInputSoon();
      return;
    }
    focusPending = next && shouldFocus;
    if (!controlled()) internal.set(next);
    props.onSearchOpenChange?.(next);
  };
  const focusInputSoon = () => {
    focusPending = true;
    setTimeout(() => {
      if (focusPending && wantOpen()) {
        focusPending = false;
        inputRef?.focus();
      }
    }, 16);
  };

  // Search fields phase machine: mount on open (entering → shown), exit → unmount.
  effect(() => {
    const want = wantOpen();
    if (phaseTimer !== undefined) {
      clearTimeout(phaseTimer);
      phaseTimer = undefined;
    }
    untracked(() => {
      const spec = look.exitMs;
      if (want) {
        if (!fieldsMounted()) fieldsMounted.set(true);
        phase.set("entering");
        phaseTimer = setTimeout(() => {
          phaseTimer = undefined;
          if (wantOpen()) phase.set("shown");
        }, spec > 0 ? 16 : 0);
      } else if (fieldsMounted()) {
        phase.set("exiting");
        phaseTimer = setTimeout(() => {
          phaseTimer = undefined;
          if (wantOpen()) return;
          fieldsMounted.set(false);
          phase.set("hidden");
        }, look.exitMs);
      }
    });
  });
  cleanup(() => {
    if (phaseTimer !== undefined) {
      clearTimeout(phaseTimer);
      phaseTimer = undefined;
    }
  });

  // Focus the search input when opening asked for it (after the fields mounted).
  effect(() => {
    if (!wantOpen() || !focusPending) return;
    const timer = setTimeout(() => {
      if (focusPending && wantOpen()) {
        focusPending = false;
        inputRef?.focus();
      }
    }, 32);
    cleanup(() => clearTimeout(timer));
  });

  // Escape while the search is open closes it and clears the query.
  effect(() => {
    if (!wantOpen()) return;
    const unbind = keymap.bind(
      "escape",
      () => {
        untracked(() => {
          setQuery("");
          setOpen(false);
        });
      },
      { when: "always", forFocus: true },
    );
    cleanup(unbind);
  });

  const closeSearch = () => {
    setQuery("");
    setOpen(false);
  };

  const select = (id: string) => {
    if (id !== props.activeId) props.onChange(id);
  };

  const liquidPill = useLiquidPill<string>({
    active: () => props.activeId,
    items: () => props.items.map((item) => ({ value: item.id, disabled: item.disabled })),
    enabled: () => true,
    motion: () => look.pillMotion,
    onScrub: (id) => select(id),
    pillStyle: () => look.pillStyle,
    testID: () => base("pill"),
  });

  const itemState = (item: ToneFloatingDockItem): FloatingDockItemState => ({
    active: item.id === props.activeId,
    disabled: !!item.disabled,
  });

  const badgeNode = (item: ToneFloatingDockItem): JSX.Element | null => {
    const badge = resolveFloatingDockBadge(item.badge);
    if (badge.kind === "dot") {
      return (
        <View
          testID={tabId(item.id) ? `${tabId(item.id)}-badge-dot` : undefined}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.badgeDotStyle}
        />
      );
    }
    if (badge.kind === "count") {
      return (
        <View testID={tabId(item.id) ? `${tabId(item.id)}-badge` : undefined} style={look.badgeCountStyle}>
          <Text testID={tabId(item.id) ? `${tabId(item.id)}-badge-text` : undefined} style={look.badgeTextStyle}>
            {badge.text}
          </Text>
        </View>
      );
    }
    return null;
  };

  const iconNode = (item: ToneFloatingDockItem, st: FloatingDockItemState): JSX.Element => {
    if (item.icon === undefined) {
      return (
        <ToneIcon
          name="square"
          size={FLOATING_DOCK_ICON_SIZE}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.iconTint(st)}
        />
      );
    }
    if (typeof item.icon === "string") {
      return (
        <ToneIcon
          name={item.icon as ToneIconName}
          size={FLOATING_DOCK_ICON_SIZE}
          strokeWidth={TONE_ICON_STROKE}
          absoluteStrokeWidth
          tint={look.iconTint(st)}
        />
      );
    }
    return item.icon;
  };

  const tooltipFor = (item: ToneFloatingDockItem): JSX.Element => (
    <Tooltip placement="top" delay={500} offset={6} margin={8}>
      <View testID={tabId(item.id) ? `${tabId(item.id)}-tooltip` : undefined} style={look.tooltipBubbleStyle}>
        <Text
          testID={tabId(item.id) ? `${tabId(item.id)}-tooltip-label` : undefined}
          style={look.tooltipLabelStyle}
        >
          {item.label}
        </Text>
      </View>
    </Tooltip>
  );

  const fields = (): JSX.Element => {
    const winW = windowSize()?.width ?? 0;
    return (
      <View
        testID={base("search-fields")}
        style={{ ...look.fieldsStyle, ...look.fieldsMotionStyle(phase()) }}
      >
        <Input
          ref={(node: InputRef) => {
            inputRef = node;
          }}
          testID={base("search-input")}
          value={currentQuery()}
          placeholder={look.searchPlaceholder}
          accessibilityLabel={look.searchPlaceholder}
          autoFocus
          submitBehavior="submit"
          style={look.inputStyle(winW)}
          focusStyle={look.inputFocusStyle}
          onChange={(e: { value: string }) => setQuery(e.value)}
          onKeyDown={(e: KeyEvent) => {
            if (e.isComposing) return;
            if (e.key === "Escape") {
              closeSearch();
            }
          }}
        />
        <Button
          testID={base("search-close")}
          accessibilityLabel={look.closeSearchLabel}
          style={look.closeButtonStyle(hoveredClose())}
          activeStyle={look.buttonActiveStyle}
          focusVisibleStyle={look.focusVisibleStyle}
          onMouseEnter={() => hoveredClose.set(true)}
          onMouseLeave={() => hoveredClose.set(false)}
          onPress={closeSearch}
        >
          <ToneIcon
            name="x"
            size={FLOATING_DOCK_SEARCH_CLOSE_ICON}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.closeIconTint(hoveredClose())}
          />
        </Button>
      </View>
    );
  };

  const searchCapsule = (): JSX.Element => {
    const openNow = wantOpen();
    return (
      <View testID={base("search")} style={look.searchCapsuleStyle}>
        <View testID={base("search-inner")} style={look.searchInnerStyle(openNow)}>
          <Button
            testID={base("search-toggle")}
            accessibilityLabel={look.searchPlaceholder}
            expanded={openNow}
            style={look.searchButtonStyle(openNow)}
            hoverStyle={look.searchButtonHoverStyle}
            activeStyle={look.buttonActiveStyle}
            focusVisibleStyle={look.focusVisibleStyle}
            onPress={() => {
              if (!openNow) setOpen(true, true);
              else focusInputSoon();
            }}
          >
            <ToneIcon
              name="search"
              size={FLOATING_DOCK_SEARCH_ICON}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.searchIconTint(openNow)}
            />
          </Button>
          {fieldsMounted() ? fields() : null}
        </View>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.wrapStyle}
    >
      <View testID={base("nav")} role="navigation" accessibilityLabel={look.label} style={look.navStyle}>
        <View
          style={{ position: "relative", flexDirection: "row", alignItems: "center" }}
          ref={liquidPill.rowRef}
          {...liquidPill.panHandlers}
          panActivation={liquidPill.panActivation}
        >
        <Tabs
          testID={base("tabs")}
          orientation="horizontal"
          accessibilityLabel={props.ariaLabel !== undefined && props.ariaLabel !== null ? props.ariaLabel : undefined}
          style={look.listStyle}
        >
          {() => (
            <>
              {liquidPill.pill()}
              {props.items.map((item) => {
            const st = itemState(item);
            return (
              <Tab
                testID={tabId(item.id)}
                selected={st.active}
                disabled={st.disabled}
                accessibilityLabel={!look.showLabels ? item.label : undefined}
                tooltip={!look.showLabels ? tooltipFor(item) : undefined}
                onPress={() => select(item.id)}
                onLayout={(e) => liquidPill.onItemLayout(item.id, e.bounds)}
                style={look.itemStyle(st)}
                hoverStyle={look.itemHoverStyle(st)}
                focusVisibleStyle={look.focusVisibleStyle}
              >
                <View
                  testID={tabId(item.id) ? `${tabId(item.id)}-icon` : undefined}
                  style={look.iconSlotStyle}
                >
                  {iconNode(item, st)}
                  {badgeNode(item)}
                </View>
                {look.showLabels ? (
                  <Text testID={tabId(item.id) ? `${tabId(item.id)}-label` : undefined} style={look.labelStyle(st)}>
                    {item.label}
                  </Text>
                ) : null}
              </Tab>
            );
          })}
            </>
          )}
        </Tabs>
        </View>
      </View>
      {props.searchable ? searchCapsule() : null}
      {props.trailingAction}
    </View>
  );
}

export const FloatingDock = ToneFloatingDock;
export type FloatingDockProps = ToneFloatingDockProps;
export default ToneFloatingDock;
