/**
 * ToneNavigationMenu — Tone UI's rich top navigation menu on NSH.
 *
 * A navigation landmark (`role="navigation"`) holding a horizontal list of
 * top-level links/buttons and panel triggers: 32pt-tall items with a shared
 * hover pill (NSH `sharedElement` + Tone's snappy spring), 14pt medium labels
 * that turn ink on hover/open, `selected` fill on an open trigger and a 13pt
 * ChevronDown that turns 180° while open. Panel triggers wrap an NSH
 * `HoverCard` (openDelay 60ms / closeDelay 160ms) so pointer rest opens the
 * panel, moving to another trigger switches immediately, moving between the
 * trigger and the floating glass panel keeps it open, a press outside or
 * Escape dismisses it; pressing a trigger toggles it. Panels use
 * `glassSurfaceLook("floating")` at the `lg` corner, a capped scrolling body,
 * a 280pt one-column or 460pt / two-column link grid (from the 640pt
 * breakpoint when `columns={2}` or more than three links) and directional
 * content cross-fades. Top-level Left/Right/Home/End moves focus (switching an
 * open panel), Up/Down/Left/Right/Home/End move between rows, ArrowDown/Up on
 * a trigger opens it and focuses the first/last link, Escape returns focus to
 * the trigger and Tab closes an open panel. Safe hrefs render base `Link`s
 * (guarding like Tone's `sanitizeToneSafeHref`), everything else a base
 * `Button`.
 */
import {
  cleanup,
  createMotion,
  Easing,
  effect,
  locale as nshLocale,
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  type JSX,
  type KeyEvent,
  type TextStyle,
  type ViewRef,
  type ViewStyle,
} from "nsh";
import { Button, HoverCard, Link, type OpenChangeReason } from "nsh/base";
import {
  isNavigationMenuWide,
  NAVIGATION_MENU_COLLISION_PADDING,
  NAVIGATION_MENU_SIDE_OFFSET,
  navigationMenuLook,
  resolveNavigationMenuLabel,
  resolveNavigationMenuPanelWidth,
  type Live,
  type ToneNavigationMenuAlign,
  type ToneNavigationMenuSide,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { sanitizeBreadcrumbHref } from "./breadcrumb";

export type { ToneNavigationMenuAlign, ToneNavigationMenuSide };

export interface ToneNavigationLinkItem {
  id?: string;
  title: string;
  href?: string;
  description?: string;
  icon?: JSX.Element | ToneIconName;
  badge?: string;
  onSelect?: () => void;
}

export interface ToneNavigationMenuItem {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  links?: ReadonlyArray<ToneNavigationLinkItem>;
  content?: JSX.Element;
  columns?: 1 | 2;
}

export interface ToneNavigationMenuProps {
  /** Top-level items and their dropdown groups. */
  items: ReadonlyArray<ToneNavigationMenuItem>;
  /** Side of the trigger the panel goes on (default `"bottom"`, flips when no room). */
  side?: ToneNavigationMenuSide;
  /** Alignment along that side (default `"start"`). */
  align?: ToneNavigationMenuAlign;
  /** Gap between trigger and panel (default `8`). */
  sideOffset?: number;
  /** Accessible name of the navigation landmark (default `Main navigation` / `主导航`). */
  ariaLabel?: string;
  /** Tone parity alias of `ariaLabel`. */
  "aria-label"?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string;
  /** Copy locale (`zh*` → Chinese); defaults to NSH's locale. */
  locale?: string;
  className?: string;
  class?: string;
  /** Extra root style over the look's. */
  style?: Live<ViewStyle | undefined>;
  /** Root navigation id; suffixes are listed in the component docs. */
  testID?: string;
  /** Item opened at first (uncontrolled), useful for a pinned demo/shot. */
  defaultOpenItemId?: string | null;
  /** Controlled open item id (NSH extension); pair with `onOpenChange`. */
  openItemId?: string | null;
  /** An item's panel opened or closed, with why (NSH extension). */
  onOpenChange?: (e: { itemId: string; open: boolean; reason: OpenChangeReason }) => void;
}

type Direction = "left" | "right" | "none";

let navigationMenuSequence = 0;

function hasPanel(item: ToneNavigationMenuItem): boolean {
  return Boolean((item.links && item.links.length > 0) || item.content !== undefined);
}

function asElement(value: unknown): JSX.Element {
  return value as JSX.Element;
}

const bezier = (points: readonly [number, number, number, number]) =>
  Easing.bezier(points[0], points[1], points[2], points[3]);

/** Directional content wrapper: fades over 180ms and shifts 220ms from ±14pt. */
function NavPanelBody(props: {
  look: ReturnType<typeof navigationMenuLook>;
  direction: Direction;
  children?: JSX.Element;
}) {
  const motion = createMotion();

  effect(() => {
    const state = props.look.axis.motion.state();
    const timing = props.look.motion;
    if (state.reduced) {
      motion.opacity.set(1);
      motion.translateX.set(0);
      return;
    }
    const offset =
      props.direction === "right"
        ? timing.contentOffset
        : props.direction === "left"
          ? -timing.contentOffset
          : 0;
    motion.opacity.set(0);
    motion.translateX.set(offset);
    const easing = bezier(timing.outEasingPoints);
    motion.opacity.timing(1, { duration: timing.contentOpacityMs, easing });
    motion.translateX.timing(0, { duration: timing.contentShiftMs, easing });
    cleanup(() => {
      motion.stop();
    });
  });

  return (
    <View style={{ ...motion.style } as ViewStyle}>
      {props.children}
    </View>
  );
}

/**
 * ToneNavigationMenu: a rich top navigation bar with hover/click panels,
 * a shared hover pill, link grids or custom content, and keyboard support.
 */
export function ToneNavigationMenu(props: ToneNavigationMenuProps) {
  navigationMenuSequence += 1;
  const instanceId = navigationMenuSequence;
  const pillKey = `tone-navigation-pill-${instanceId}`;
  const look = navigationMenuLook({ style: props.style });

  const internalOpen = signal<string | null>(props.defaultOpenItemId ?? null);
  const hoveredId = signal<string | null>(null);
  const focusedIndex = signal<number | null>(null);
  const panelFocusIndex = signal<number | null>(null);
  const activationDirection = signal<Direction>("none");
  const pendingFocus = signal<{ itemId: string; target: "first" | "last" } | null>(null);

  const triggerRefs = new Map<string, ViewRef>();
  const panelLinkRefs = new Map<string, ViewRef>();
  let pendingRefocus: string | null = null;

  const items = () => props.items ?? [];
  const activeId = () =>
    props.openItemId !== undefined ? props.openItemId : internalOpen();
  const viewport = () => windowSize();
  const locale = () => String(props.locale ?? nshLocale() ?? "en");
  const resolvedLabel = () =>
    props["aria-label"] ??
    props.ariaLabel ??
    props.accessibilityLabel ??
    resolveNavigationMenuLabel(locale());
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);

  const setActive = (next: string | null, reason: OpenChangeReason) => {
    const prev = activeId();
    if (prev === next) return;
    if (next !== null) {
      pendingRefocus = null;
      const list = items();
      if (!list.some((item) => item.id === next)) return;
      const pi = prev !== null ? list.findIndex((item) => item.id === prev) : -1;
      const ni = list.findIndex((item) => item.id === next);
      activationDirection.set(prev === null || pi < 0 || ni < 0 ? "none" : ni > pi ? "right" : "left");
    } else {
      panelFocusIndex.set(null);
      pendingFocus.set(null);
    }
    if (props.openItemId === undefined) internalOpen.set(next);
    props.onOpenChange?.({ itemId: next ?? prev ?? "", open: next !== null, reason });
  };

  const focusTrigger = (itemId: string) => {
    triggerRefs.get(itemId)?.focus();
  };

  // After a panel closes (Escape or selection), the overlay unmounts with
  // its focused link; mark the trigger to regain focus when HoverCard's
  // onClose reports the popup gone, so focus is not dropped with the content.
  const refocusTrigger = (itemId: string) => {
    pendingRefocus = itemId;
  };

  const focusTopAt = (index: number, reason: OpenChangeReason) => {
    const list = items();
    if (list.length === 0) return;
    const count = list.length;
    const idx = ((index % count) + count) % count;
    const item = list[idx]!;
    focusedIndex.set(idx);
    const active = activeId();
    if (active !== null) {
      if (hasPanel(item)) setActive(item.id, reason);
      else setActive(null, reason);
    }
    focusTrigger(item.id);
  };

  const moveTopFocus = (direction: "left" | "right" | "first" | "last", reason: OpenChangeReason) => {
    const list = items();
    if (list.length === 0) return;
    if (direction === "first") {
      focusTopAt(0, reason);
      return;
    }
    if (direction === "last") {
      focusTopAt(list.length - 1, reason);
      return;
    }
    const current = focusedIndex();
    const baseIndex = current !== null && current >= 0 && current < list.length ? current : 0;
    focusTopAt(baseIndex + (direction === "right" ? 1 : -1), reason);
  };

  // Moves focus into a freshly mounted panel once its links are refs.
  effect(() => {
    const pending = pendingFocus();
    const active = activeId();
    if (!pending || active !== pending.itemId) return;
    let cancelled = false;
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const attempt = (triesLeft: number) => {
      if (cancelled) return;
      const item = items().find((candidate) => candidate.id === pending.itemId);
      const links = item?.links ?? [];
      if (links.length === 0) {
        pendingFocus.set(null);
        return;
      }
      const idx = pending.target === "first" ? 0 : links.length - 1;
      const target = panelLinkRefs.get(`${pending.itemId}:${idx}`);
      if (target) {
        target.focus();
        panelFocusIndex.set(idx);
        pendingFocus.set(null);
        return;
      }
      if (triesLeft > 0) {
        timers.push(setTimeout(() => attempt(triesLeft - 1), 16));
      } else {
        pendingFocus.set(null);
      }
    };
    timers.push(setTimeout(() => attempt(3), 16));
    cleanup(() => {
      cancelled = true;
      for (const timer of timers) clearTimeout(timer);
    });
  });

  const togglePanel = (item: ToneNavigationMenuItem, index: number) => {
    focusedIndex.set(index);
    if (activeId() === item.id) setActive(null, "triggerPress");
    else setActive(item.id, "triggerPress");
  };

  const onTopItemMouseEnter = (item: ToneNavigationMenuItem, trigger: boolean) => {
    hoveredId.set(item.id);
    const active = activeId();
    if (trigger) {
      if (active !== null && active !== item.id) setActive(item.id, "hover");
    } else if (active !== null) {
      setActive(null, "hover");
    }
  };

  const onRowKeyDown = (e: KeyEvent) => {
    if (e.isComposing || panelFocusIndex() !== null) return;
    const key = e.key;
    if (key === "Escape") {
      const active = activeId();
      if (active !== null) {
        refocusTrigger(active);
        setActive(null, "cancel");
      }
      return;
    }
    if (key === "Tab") {
      if (activeId() !== null) setActive(null, "cancel");
      return;
    }
    if (key === "ArrowRight" || key === "ArrowLeft") {
      moveTopFocus(key === "ArrowRight" ? "right" : "left", "focus");
      return;
    }
    if (key === "Home" || key === "End") {
      moveTopFocus(key === "Home" ? "first" : "last", "focus");
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      const idx = focusedIndex();
      if (idx === null) return;
      const item = items()[idx];
      if (!item || !hasPanel(item)) return;
      if (activeId() !== item.id) setActive(item.id, "focus");
      pendingFocus.set({ itemId: item.id, target: key === "ArrowDown" ? "first" : "last" });
    }
  };

  const focusPanelLink = (item: ToneNavigationMenuItem, index: number) => {
    const links = item.links ?? [];
    if (links.length === 0) return;
    const idx = ((index % links.length) + links.length) % links.length;
    const target = panelLinkRefs.get(`${item.id}:${idx}`);
    target?.focus();
    panelFocusIndex.set(idx);
  };

  const onPanelKeyDown = (e: KeyEvent, item: ToneNavigationMenuItem) => {
    if (e.isComposing) return;
    const key = e.key;
    if (key === "Escape") {
      if (activeId() === item.id) {
        refocusTrigger(item.id);
        setActive(null, "cancel");
      }
      return;
    }
    const links = item.links ?? [];
    if (links.length === 0) return;
    const current = panelFocusIndex();
    if (key === "ArrowDown") {
      focusPanelLink(item, (current ?? -1) + 1);
      return;
    }
    if (key === "ArrowUp") {
      focusPanelLink(item, (current ?? 0) - 1);
      return;
    }
    if (key === "Home") {
      focusPanelLink(item, 0);
      return;
    }
    if (key === "End") {
      focusPanelLink(item, links.length - 1);
      return;
    }
    if (key === "Tab") {
      const first = current === null || current <= 0;
      const last = current === null || current >= links.length - 1;
      if ((e.modifiers.shift && first) || (!e.modifiers.shift && last)) {
        setActive(null, "cancel");
        focusTrigger(item.id);
      }
    }
  };

  const hoverPill = () => (
    <View
      testID={base("hover")}
      accessible={false}
      focusable={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      sharedElement={look.pillMotion() ? pillKey : undefined}
      sharedTransition={look.pillMotion() ? look.sharedSpring : undefined}
      style={look.hoverPillStyle()}
    />
  );

  const renderLinkRow = (item: ToneNavigationMenuItem, index: number, link: ToneNavigationLinkItem, linkIndex: number) => {
    const href = sanitizeBreadcrumbHref(link.href);
    const isRealLink = Boolean(href && href !== "#");
    const refKey = `${item.id}:${linkIndex}`;
    const rowTestID = base(`panel-link-${index}-${linkIndex}`);
    const choose = () => {
      link.onSelect?.();
      refocusTrigger(item.id);
      setActive(null, "select");
    };
    const body = (
      <>
        {link.icon !== undefined ? (
          <View
            testID={base(`panel-link-icon-${index}-${linkIndex}`)}
            style={look.linkIconStyle()}
          >
            {typeof link.icon === "string" ? (
              <ToneIcon name={link.icon as ToneIconName} size={16} tint={look.linkIconTint()} />
            ) : (
              asElement(link.icon)
            )}
          </View>
        ) : null}
        <View style={look.linkBodyStyle()}>
          <View style={look.linkTitleRowStyle()}>
            <Text
              testID={base(`panel-link-title-${index}-${linkIndex}`)}
              style={look.linkTitleStyle()}
            >
              {link.title}
            </Text>
            {link.badge !== undefined ? (
              <View
                testID={base(`panel-link-badge-${index}-${linkIndex}`)}
                style={look.linkBadgeStyle()}
              >
                <Text style={look.linkBadgeTextStyle()}>{link.badge}</Text>
              </View>
            ) : null}
          </View>
          {link.description !== undefined ? (
            <Text
              testID={base(`panel-link-desc-${index}-${linkIndex}`)}
              style={look.linkDescriptionStyle()}
            >
              {link.description}
            </Text>
          ) : null}
        </View>
      </>
    );
    return (
      <View
        testID={base(`panel-item-${index}-${linkIndex}`)}
        style={look.gridItemStyle()}
      >
        {isRealLink ? (
          <Link
            testID={rowTestID}
            ref={(node: ViewRef) => {
              if (node) panelLinkRefs.set(refKey, node);
              else panelLinkRefs.delete(refKey);
            }}
            href={href}
            openWith="system"
            accessibilityLabel={link.title}
            onPress={choose}
            onFocusIn={() => panelFocusIndex.set(linkIndex)}
            style={look.linkRowStyle()}
            hoverStyle={look.linkRowHoverStyle()}
            focusVisibleStyle={look.linkRowFocusVisibleStyle()}
          >
            {body}
          </Link>
        ) : (
          <Button
            testID={rowTestID}
            ref={(node: ViewRef) => {
              if (node) panelLinkRefs.set(refKey, node);
              else panelLinkRefs.delete(refKey);
            }}
            accessibilityLabel={link.title}
            onPress={choose}
            onFocusIn={() => panelFocusIndex.set(linkIndex)}
            style={look.linkRowStyle()}
            hoverStyle={look.linkRowHoverStyle()}
            focusVisibleStyle={look.linkRowFocusVisibleStyle()}
          >
            {body}
          </Button>
        )}
      </View>
    );
  };

  const renderPanel = (item: ToneNavigationMenuItem, index: number) => {
    const links = item.links ?? [];
    const wide = isNavigationMenuWide(item);
    const hasLinks = links.length > 0;
    const panelWidth = (): number | undefined =>
      hasLinks ? resolveNavigationMenuPanelWidth(wide, viewport().width) : undefined;
    return (
      <Scroll
        testID={base(`panel-scroll-${index}`)}
        scrollbar={false}
        bounces={false}
        style={look.scrollStyle(viewport().height, panelWidth())}
      >
        <View
          testID={base(`panel-${index}`)}
          style={look.contentStyle(panelWidth())}
          onFocusIn={() => {
            if (panelFocusIndex() === null) panelFocusIndex.set(-1);
          }}
          onKeyDown={(e: KeyEvent) => onPanelKeyDown(e, item)}
        >
          <NavPanelBody look={look} direction={activationDirection()}>
            {item.content !== undefined ? (
              <View testID={base(`panel-custom-${index}`)}>{item.content}</View>
            ) : hasLinks ? (
              <View
                testID={base(`panel-grid-${index}`)}
                role="list"
                style={look.gridStyle(wide, viewport().width)}
              >
                {links.map((link, linkIndex) => renderLinkRow(item, index, link, linkIndex))}
              </View>
            ) : null}
          </NavPanelBody>
        </View>
      </Scroll>
    );
  };

  const side = () => props.side ?? "bottom";
  const align = () => props.align ?? "start";

  return (
    <Scroll
      testID={props.testID}
      horizontal
      scrollbar={false}
      bounces={false}
      role="navigation"
      accessibilityLabel={resolvedLabel()}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle()}
    >
      <View
        testID={base("list")}
        role="list"
        style={look.rowStyle()}
        onKeyDown={(e: KeyEvent) => onRowKeyDown(e)}
        onMouseLeave={() => hoveredId.set(null)}
      >
        {items().map((item, index) => {
          const href = sanitizeBreadcrumbHref(item.href);
          const isRealLink = Boolean(href && href !== "#");
          const panel = hasPanel(item);
          if (panel) {
            return (
              <View
                testID={base(`item-${index}`)}
                style={look.itemStyle()}
              >
                <HoverCard
                  open={activeId() === item.id}
                  openDelay={look.motion.openDelay}
                  closeDelay={look.motion.closeDelay}
                  placement={side()}
                  align={align()}
                  offset={props.sideOffset ?? NAVIGATION_MENU_SIDE_OFFSET}
                  margin={NAVIGATION_MENU_COLLISION_PADDING}
                  popupStyle={look.popupStyle(side(), viewport().width)}
                  popupStartingStyle={look.popupStartingStyle(side())}
                  popupEndingStyle={look.popupEndingStyle(side())}
                  onOpenChange={(e) => {
                    if (e.open) {
                      if (activeId() !== item.id) setActive(item.id, e.reason);
                    } else if (activeId() === item.id) {
                      if (e.reason === "cancel") pendingRefocus = item.id;
                      setActive(null, e.reason);
                    }
                  }}
                  onClose={() => {
                    if (pendingRefocus === item.id && activeId() !== item.id) {
                      pendingRefocus = null;
                      focusTrigger(item.id);
                    }
                  }}
                  trigger={
                    <View
                      testID={base(`trigger-wrap-${index}`)}
                      style={look.triggerWrapStyle()}
                    >
                      <Button
                        testID={base(`trigger-${index}`)}
                        ref={(node: ViewRef) => {
                          if (node) triggerRefs.set(item.id, node);
                          else triggerRefs.delete(item.id);
                        }}
                        accessibilityLabel={item.label}
                        expanded={activeId() === item.id}
                        hasPopup
                        hitSlop={look.hitSlop()}
                        onPress={() => togglePanel(item, index)}
                        onMouseEnter={() => onTopItemMouseEnter(item, true)}
                        onFocusIn={() => focusedIndex.set(index)}
                        style={look.triggerStyle(activeId() === item.id)}
                        activeStyle={look.triggerActiveStyle()}
                        focusVisibleStyle={look.focusVisibleStyle()}
                      >
                        {hoveredId() === item.id ? hoverPill() : null}
                        <View style={look.triggerContentStyle()}>
                          <Text
                            testID={base(`label-${index}`)}
                            style={look.labelStyle(
                              activeId() === item.id,
                              hoveredId() === item.id
                            )}
                          >
                            {item.label}
                          </Text>
                          <View
                            testID={base(`chevron-${index}`)}
                            style={look.chevronStyle(activeId() === item.id)}
                          >
                            <ToneIcon
                              name="chevron-down"
                              size={13}
                              strokeWidth={1.5}
                              absoluteStrokeWidth
                              tint={look.chevronTint()}
                            />
                          </View>
                        </View>
                      </Button>
                    </View>
                  }
                >
                  {renderPanel(item, index)}
                </HoverCard>
              </View>
            );
          }
          return (
            <View
              testID={base(`item-${index}`)}
              style={look.itemStyle()}
            >
              {isRealLink ? (
                <Link
                  testID={base(`link-${index}`)}
                  ref={(node: ViewRef) => {
                    if (node) triggerRefs.set(item.id, node);
                    else triggerRefs.delete(item.id);
                  }}
                  href={href}
                  openWith="system"
                  accessibilityLabel={item.label}
                  hitSlop={look.hitSlop()}
                  onPress={() => item.onSelect?.()}
                  onMouseEnter={() => onTopItemMouseEnter(item, false)}
                  onFocusIn={() => focusedIndex.set(index)}
                  style={look.triggerStyle(false)}
                  activeStyle={look.triggerActiveStyle()}
                  focusVisibleStyle={look.focusVisibleStyle()}
                >
                  {hoveredId() === item.id ? hoverPill() : null}
                  <View style={look.triggerContentStyle()}>
                    <Text
                      testID={base(`label-${index}`)}
                      style={look.labelStyle(false, hoveredId() === item.id)}
                    >
                      {item.label}
                    </Text>
                  </View>
                </Link>
              ) : (
                <Button
                  testID={base(`link-${index}`)}
                  ref={(node: ViewRef) => {
                    if (node) triggerRefs.set(item.id, node);
                    else triggerRefs.delete(item.id);
                  }}
                  accessibilityLabel={item.label}
                  hitSlop={look.hitSlop()}
                  onPress={() => item.onSelect?.()}
                  onMouseEnter={() => onTopItemMouseEnter(item, false)}
                  onFocusIn={() => focusedIndex.set(index)}
                  style={look.triggerStyle(false)}
                  activeStyle={look.triggerActiveStyle()}
                  focusVisibleStyle={look.focusVisibleStyle()}
                >
                  {hoveredId() === item.id ? hoverPill() : null}
                  <View style={look.triggerContentStyle()}>
                    <Text
                      testID={base(`label-${index}`)}
                      style={look.labelStyle(false, hoveredId() === item.id)}
                    >
                      {item.label}
                    </Text>
                  </View>
                </Button>
              )}
            </View>
          );
        })}
      </View>
    </Scroll>
  );
}

export type NavigationMenuItem = ToneNavigationMenuItem;
export type NavigationLinkItem = ToneNavigationLinkItem;
export type NavigationMenuProps = ToneNavigationMenuProps;
export type NavigationMenuSide = ToneNavigationMenuSide;
export type NavigationMenuAlign = ToneNavigationMenuAlign;
export const NavigationMenu = ToneNavigationMenu;
export default ToneNavigationMenu;
