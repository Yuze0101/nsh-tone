/**
 * ToneSidebarNav — Tone UI's sidebar navigation on NSH Views + Scroll.
 *
 * Groups stack 16pt apart with muted 13pt/500 labels; each item row is a base
 * `Button` over an active (`tone-bg-selected`) or hover (`tone-bg-hover`)
 * overlay that travels with an NSH `sharedElement` spring
 * (`SIDEBAR_NAV_SPRING`). Expanded rows show a leading icon, a truncating
 * 14pt/500 label, a badge pill and (with children) a turning chevron; parents
 * open their 16pt-indented bordered submenu with `nsh/base` `Collapsible`
 * (`reveal`), auto-expanding when `activeId` lands on a child. Selecting a
 * row reports its id through `onSelect`; active leaves carry
 * `accessibilityState.current = "page"` and parents expose `expanded`.
 * `collapsed` renders a 32pt icon-only rail: leaves wrap in ToneTooltip
 * (right, 280ms), parents open a right-side TonePopover flyout listing their
 * children (192pt wide, 6pt inset). The root is a hidden-scrollbar `Scroll`
 * landmark labelled `"Sidebar navigation"` / `"侧边导航"`; RTL locales mirror
 * the layout and chevron.
 */
import {
  effect,
  signal,
  untracked,
  Scroll,
  Text,
  View,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import { Button, Collapsible } from "nsh/base";
import {
  read,
  SIDEBAR_NAV_SPRING,
  sidebarNavLook,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { TonePopover } from "./popover";
import { ToneTooltip } from "./tooltip";

export interface ToneSidebarNavSubItem {
  id: string;
  label: string;
  badge?: string | number;
}

export interface ToneSidebarNavItem {
  id: string;
  label: string;
  /** A bundled Lucide icon name (14pt, tinted by state) or custom JSX. */
  icon?: ToneIconName | JSX.Element;
  badge?: string | number;
  /** Submenu entries; when present the row becomes a disclosure in expanded mode or a flyout trigger when collapsed. */
  children?: ReadonlyArray<ToneSidebarNavSubItem>;
}

export interface ToneSidebarNavGroup {
  label?: string;
  items: ReadonlyArray<ToneSidebarNavItem>;
}

export interface ToneSidebarNavProps {
  groups: ReadonlyArray<ToneSidebarNavGroup>;
  /** Id of the active row or child (reactive). Matches a parent when one of its children is active. */
  activeId: string;
  /** A row (or child, or collapsed flyout entry) was chosen; the app owns `activeId`. */
  onSelect: (id: string) => void;
  /** Icon-only rail with tooltips and flyouts (default `false`). */
  collapsed?: Live<boolean | undefined>;
  /** Accessible name of the navigation landmark (default `"Sidebar navigation"` / `"侧边导航"`). */
  ariaLabel?: string;
  /** NSH alias of `ariaLabel`. */
  accessibilityLabel?: string | null;
  /** Copy and direction locale; defaults to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Extra style on the root scroll landmark (over the look's). */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  className?: string;
  /** Root id; groups `${testID}-groups`, item rows `${testID}-item-${id}`, labels `${testID}-item-${id}-label`, badges `${testID}-item-${id}-badge`, chevrons `${testID}-item-${id}-chevron`, overlays `${testID}-active` / `${testID}-hover`, submenu panels `${testID}-sub-${id}`, sub rows `${testID}-sub-${subId}`, flyouts `${testID}-flyout-${id}`, tooltips `${testID}-tooltip-${id}`. */
  testID?: string;
}

const RTL_BASE_LANGS = new Set(["ar", "he", "iw", "fa", "ur", "ps", "sd", "ug", "yi"]);

function isRtlLocale(value: string): boolean {
  const base = value.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return RTL_BASE_LANGS.has(base);
}

let sidebarNavSeq = 0;

function initialExpandedFrom(groups: ReadonlyArray<ToneSidebarNavGroup>, activeId: string): Record<string, boolean> {
  const initial: Record<string, boolean> = {};
  for (const group of groups) {
    for (const item of group.items) {
      if (item.children?.some((child) => child.id === activeId)) initial[item.id] = true;
    }
  }
  return initial;
}

export function ToneSidebarNav(props: ToneSidebarNavProps) {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const uiLocale = () => String(read(props.locale) ?? nshLocale() ?? "en");
  const isZh = () => uiLocale().toLowerCase().startsWith("zh");
  const navLabel = () =>
    props.ariaLabel ?? props.accessibilityLabel ?? (isZh() ? "侧边导航" : "Sidebar navigation");

  const look = sidebarNavLook({
    collapsed: () => !!read(props.collapsed),
    rtl: () => isRtlLocale(uiLocale()),
    style: props.style,
  });

  const navInstance = ++sidebarNavSeq;
  const activeKey = `sidebar-${navInstance}-active`;
  const hoverKey = `sidebar-${navInstance}-hover`;

  const expanded = signal<Record<string, boolean>>(
    initialExpandedFrom(props.groups ?? [], props.activeId)
  );
  const hoveredId = signal<string | null>(null);
  const flyoutId = signal<string | null>(null);

  // Auto-expand the parent of the active child whenever activeId or groups change.
  effect(() => {
    const active = props.activeId;
    const groups = props.groups ?? [];
    const current = untracked(() => expanded());
    let next: Record<string, boolean> | undefined;
    for (const group of groups) {
      for (const item of group.items) {
        if (item.children?.some((child) => child.id === active) && !current[item.id]) {
          next = { ...(next ?? current), [item.id]: true };
        }
      }
    }
    if (next) expanded.set(next);
  });

  // Close a collapsed flyout when the nav expands.
  effect(() => {
    const isCollapsed = !!read(props.collapsed);
    if (!isCollapsed && untracked(() => flyoutId()) !== null) flyoutId.set(null);
  });

  const toggleExpanded = (id: string) => {
    const prefix = `sub:${id}:`;
    if ((hoveredId() ?? "").startsWith(prefix)) hoveredId.set(null);
    const current = expanded();
    expanded.set({ ...current, [id]: !current[id] });
  };

  const renderSub = (
    item: ToneSidebarNavItem,
    sub: ToneSidebarNavSubItem,
    flyout: boolean
  ) => {
    const subId = base(`sub-${sub.id}`);
    const subKey = `sub:${item.id}:${sub.id}`;
    return (
      <Button
        testID={subId}
        accessibilityState={{ current: sub.id === props.activeId ? "page" : undefined }}
        hitSlop={look.subRowHitSlop(flyout)}
        style={look.subRowStyle({
          active: sub.id === props.activeId,
          hovered: hoveredId() === subKey,
          flyout,
        })}
        focusVisibleStyle={look.subRowFocusVisibleStyle}
        onMouseEnter={() => hoveredId.set(subKey)}
        onMouseLeave={() => {
          if (hoveredId() === subKey) hoveredId.set(null);
        }}
        onPress={() => {
          props.onSelect(sub.id);
          if (flyout) {
            hoveredId.set(null);
            flyoutId.set(null);
          }
        }}
      >
        <Text
          testID={subId ? `${subId}-label` : undefined}
          style={look.subLabelStyle({
            active: sub.id === props.activeId,
            hovered: hoveredId() === subKey,
          })}
        >
          {sub.label}
        </Text>
        {sub.badge !== undefined ? (
          <Text testID={subId ? `${subId}-badge` : undefined} style={look.subBadgeStyle}>
            {String(sub.badge)}
          </Text>
        ) : null}
      </Button>
    );
  };

  const renderRows = () => {
    const groups = props.groups ?? [];
    const active = props.activeId;
    const isCollapsed = look.collapsed;
    const expandedMap = expanded();
    return groups.map((group, gIdx) => (
      <View
        testID={base(`group-${gIdx}`)}
        style={look.groupStyle}
      >
        {group.label !== undefined && !isCollapsed ? (
          <View style={look.groupLabelWrapStyle}>
            <Text testID={base(`group-label-${gIdx}`)} style={look.groupLabelStyle}>
              {group.label}
            </Text>
          </View>
        ) : null}
        <View style={look.itemsStyle}>
          {group.items.map((item) => {
            const hasChildren = (item.children?.length ?? 0) > 0;
            const isOpen = expandedMap[item.id] ?? false;
            const isActive =
              item.id === active || Boolean(item.children?.some((child) => child.id === active));
            const itemId = base(`item-${item.id}`);

            const buttonEl = (
              <Button
                testID={itemId}
                accessibilityLabel={isCollapsed ? item.label : undefined}
                accessibilityState={{ current: item.id === active && !hasChildren ? "page" : undefined }}
                expanded={hasChildren && !isCollapsed ? isOpen : undefined}
                hitSlop={isCollapsed ? look.rowHitSlop(true) : undefined}
                style={look.rowStyle({ collapsed: isCollapsed })}
                focusVisibleStyle={look.rowFocusVisibleStyle}
                onMouseEnter={() => hoveredId.set(item.id)}
                onPress={
                  isCollapsed && hasChildren
                    ? undefined
                    : () => {
                        if (hasChildren && !isCollapsed) {
                          toggleExpanded(item.id);
                        } else if (!hasChildren || !isCollapsed) {
                          props.onSelect(item.id);
                        }
                      }
                }
              >
                {isActive ? (
                  <View
                    testID={base("active")}
                    sharedElement={look.overlayMotion ? activeKey : undefined}
                    sharedTransition={look.overlayMotion ? SIDEBAR_NAV_SPRING : undefined}
                    accessible={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={look.activeSurfaceStyle}
                  />
                ) : null}
                {hoveredId() === item.id && !isActive ? (
                  <View
                    testID={base("hover")}
                    sharedElement={look.overlayMotion ? hoverKey : undefined}
                    sharedTransition={look.overlayMotion ? SIDEBAR_NAV_SPRING : undefined}
                    accessible={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={look.hoverSurfaceStyle}
                  />
                ) : null}
                <View style={look.leadingStyle}>
                  {item.icon !== undefined ? (
                    <View testID={itemId ? `${itemId}-icon` : undefined} style={look.iconWrapStyle}>
                      {typeof item.icon === "string" ? (
                        <ToneIcon
                          name={item.icon as ToneIconName}
                          size={look.iconSize}
                          tint={look.iconTint(isActive)}
                        />
                      ) : (
                        item.icon
                      )}
                    </View>
                  ) : null}
                  {!isCollapsed ? (
                    <Text
                      testID={itemId ? `${itemId}-label` : undefined}
                      style={look.labelStyle({ active: isActive, hovered: hoveredId() === item.id })}
                    >
                      {item.label}
                    </Text>
                  ) : null}
                </View>
                {!isCollapsed ? (
                  <View style={look.trailingStyle}>
                    {item.badge !== undefined ? (
                      <View testID={itemId ? `${itemId}-badge` : undefined} style={look.badgeStyle}>
                        <Text
                          testID={itemId ? `${itemId}-badge-text` : undefined}
                          style={look.badgeTextStyle}
                        >
                          {String(item.badge)}
                        </Text>
                      </View>
                    ) : null}
                    {hasChildren ? (
                      <View
                        testID={itemId ? `${itemId}-chevron` : undefined}
                        accessible={false}
                        accessibilityElementsHidden
                        style={look.chevronStyle(isOpen)}
                      >
                        <ToneIcon
                          name="chevron-right"
                          size={look.chevronSize}
                          strokeWidth={1.5}
                          absoluteStrokeWidth
                          tint={look.chevronTint}
                        />
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </Button>
            );

            if (isCollapsed) {
              if (hasChildren) {
                return (
                  <TonePopover
                    testID={base(`flyout-${item.id}`)}
                    open={flyoutId() === item.id}
                    onOpenChange={(e) => {
                      flyoutId.set(e.open ? item.id : null);
                      if (!e.open) hoveredId.set(null);
                    }}
                    placement="right"
                    align="start"
                    offset={10}
                    width={192}
                    style={look.flyoutStyle}
                    trigger={buttonEl}
                  >
                    <View style={look.flyoutHeaderWrapStyle}>
                      <Text
                        testID={base(`flyout-${item.id}-header`)}
                        style={look.flyoutHeaderStyle}
                      >
                        {item.label}
                      </Text>
                    </View>
                    {item.children!.map((sub) => renderSub(item, sub, true))}
                  </TonePopover>
                );
              }
              return (
                <ToneTooltip
                  testID={base(`tooltip-${item.id}`)}
                  label={item.label}
                  placement="right"
                  delay={280}
                  wrapperStyle={{ alignSelf: "stretch" }}
                >
                  {buttonEl}
                </ToneTooltip>
              );
            }

            if (!hasChildren) return buttonEl;
            return (
              <Collapsible
                open={isOpen}
                reveal
                content={
                  <View testID={base(`sub-${item.id}`)} style={look.subPanelStyle}>
                    {item.children!.map((sub) => renderSub(item, sub, false))}
                  </View>
                }
              >
                {buttonEl}
              </Collapsible>
            );
          })}
        </View>
      </View>
    ));
  };

  return (
    <Scroll
      testID={props.testID}
      role="navigation"
      accessibilityLabel={navLabel()}
      scrollbar={false}
      bounces={false}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
      onMouseLeave={() => hoveredId.set(null)}
    >
      <View testID={base("groups")} style={look.groupsStyle}>
        {renderRows()}
      </View>
    </Scroll>
  );
}

export const SidebarNav = ToneSidebarNav;
export type SidebarNavItem = ToneSidebarNavItem;
export type SidebarNavSubItem = ToneSidebarNavSubItem;
export type SidebarNavGroup = ToneSidebarNavGroup;
export type SidebarNavProps = ToneSidebarNavProps;
export default ToneSidebarNav;
