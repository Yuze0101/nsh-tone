/**
 * ToneBottomTabBar — Tone UI's bottom tab bar on NSH `nsh/base` `Tabs`/`Tab`
 * (catalog "Bottom Tab Bar" 底部标签栏, registry item `mobile`, source module
 * `mobile.tsx`, bucket A: View).
 *
 * A non-interactive outer wrapper (sticky bottom 0 at `zIndex: tone-z-dock`
 * 40 by default; `fixed` docks through an NSH `Overlay`; or `static`) centres
 * a floating glass capsule
 * (`popover` paper, 1pt border, popover shadow, pill corners, 6pt padding,
 * max 380pt wide, min height `tone-mobile-tabbar-h` 56pt, overflow visible for
 * badges) over an optional bottom edge feather layer (`-edge`: `tone-bg` wash
 * and four stepped backdrop slices on backdrop platforms). The wrapper pads
 * `6pt` top, `max(12, safe left/right)` sides and `max(10, safe bottom)`.
 * Inside, a `role="tablist"` grid of equal columns (4pt gap) holds the tabs;
 * each tab is a 44pt-min column with a 20pt icon box (16pt icon, ink active /
 * secondary inactive), an optional badge (6pt `tone-accent` dot for `true`,
 * 18pt-min `tone-accent-solid` count pill with `on-accent` 12/600 tabular
 * text and `99+` past 99) and a 13pt single-line label (600 ink active, 500
 * secondary inactive). The active capsule (`-pill`) is the Tabs indicator — a
 * solid paper pill (`surface` light / `elevated` dark, 1pt `tone-border` /
 * dark `tone-border-strong`, `shadowXs`) placed natively on the selected tab
 * and springing between tabs on full motion. Disabled tabs dim to 0.45 and
 * take no presses. Arrow keys / Home / End move through enabled tabs with
 * automatic selection (NSH `Tabs` roving focus, RTL aware); selecting a new
 * tab calls `onChange(id)` (Tone's selection haptic has no library-side hook
 * because `nsh/mobile` is a platform target the library does not import).
 * `persistViewTransition` and `haptic` are accepted for parity and ignored.
 */
import { Overlay, Text, View, type JSX, type ViewStyle } from "nsh";
import { Tab, Tabs } from "nsh/base";
import { useLiquidPill } from "./liquid-pill";
import {
  BOTTOM_TAB_BAR_FIXED,
  bottomTabBarLook,
  resolveBottomTabBarBadge,
  resolveBottomTabBarLabel,
  resolveBottomTabBarPosition,
  type ToneBottomTabBarPosition,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon, type ToneIconName } from "../icons";

export {
  BOTTOM_TAB_BAR_FIXED,
  BOTTOM_TAB_BAR_BADGE_DOT_END,
  BOTTOM_TAB_BAR_BADGE_DOT_SIZE,
  BOTTOM_TAB_BAR_BADGE_DOT_TOP,
  BOTTOM_TAB_BAR_BADGE_END,
  BOTTOM_TAB_BAR_BADGE_FONT_SIZE,
  BOTTOM_TAB_BAR_BADGE_FONT_WEIGHT,
  BOTTOM_TAB_BAR_BADGE_HEIGHT,
  BOTTOM_TAB_BAR_BADGE_MAX,
  BOTTOM_TAB_BAR_BADGE_MIN_WIDTH,
  BOTTOM_TAB_BAR_BADGE_PAD_X,
  BOTTOM_TAB_BAR_BADGE_TOP,
  BOTTOM_TAB_BAR_DEFAULT_POSITION,
  BOTTOM_TAB_BAR_DISABLED_OPACITY,
  BOTTOM_TAB_BAR_GAP,
  BOTTOM_TAB_BAR_ICON_BOX,
  BOTTOM_TAB_BAR_ICON_SIZE,
  BOTTOM_TAB_BAR_ITEM_GAP,
  BOTTOM_TAB_BAR_ITEM_MIN_HEIGHT,
  BOTTOM_TAB_BAR_ITEM_PAD_X,
  BOTTOM_TAB_BAR_ITEM_PAD_Y,
  BOTTOM_TAB_BAR_LABEL_LINE_HEIGHT,
  BOTTOM_TAB_BAR_LABEL_SIZE,
  BOTTOM_TAB_BAR_LABEL_WEIGHT,
  BOTTOM_TAB_BAR_LABEL_WEIGHT_ACTIVE,
  BOTTOM_TAB_BAR_MAX_WIDTH,
  BOTTOM_TAB_BAR_PAD,
  BOTTOM_TAB_BAR_PILL_OPACITY,
  BOTTOM_TAB_BAR_POSITIONS,
  BOTTOM_TAB_BAR_SPACE,
  BOTTOM_TAB_BAR_SPRING,
  BOTTOM_TAB_BAR_WRAP_PAD_BOTTOM,
  BOTTOM_TAB_BAR_WRAP_PAD_TOP,
  BOTTOM_TAB_BAR_WRAP_PAD_X,
  bottomTabBarBottomPadding,
  bottomTabBarLook,
  bottomTabBarSidePadding,
  resolveBottomTabBarBadge,
  resolveBottomTabBarDirection,
  resolveBottomTabBarLabel,
  resolveBottomTabBarPosition,
} from "../looks";
export type {
  BottomTabBarBadgeState,
  BottomTabBarItemState,
  BottomTabBarLookOptions,
  ToneBottomTabBarPosition,
} from "../looks";

export interface ToneBottomTabItem {
  /** Stable tab id reported by `onChange`. */
  id: string;
  /** Visible label. */
  label: string;
  /** Bundled Lucide icon name or a custom icon node rendered in the 20pt icon box (string names are tinted by the bar). */
  icon?: ToneIconName | JSX.Element | JSX.Element[];
  /** `true`: an accent dot; a positive number: a count pill (`99+` past 99). */
  badge?: number | boolean;
  /** Disabled tab: dimmed to 0.45, not focusable, takes no presses. */
  disabled?: boolean;
}

export interface ToneBottomTabBarProps {
  /** Tabs in order. */
  items: ReadonlyArray<ToneBottomTabItem>;
  /** Controlled selected tab id. */
  activeId: string;
  /** Called with the newly selected tab id. */
  onChange: (id: string) => void;
  /** `sticky` (default; bottom 0 at `z-index: tone-z-dock` 40), `fixed` (docks through an NSH `Overlay` at the root view bottom) or `static` (relative, no edge layer). */
  position?: ToneBottomTabBarPosition;
  /** Accepted for parity: NSH has no CSS view-transition names to persist. */
  persistViewTransition?: boolean;
  /** Reader name of the navigation landmark (default 主导航 / Main navigation). */
  ariaLabel?: string | null;
  /** Locale for the default landmark name and RTL mirroring of the tab row / arrow keys. */
  locale?: string;
  /** Accepted for parity: the library does not import `nsh/mobile` haptics. */
  haptic?: boolean;
  /** Accepted for parity; ignored. */
  sound?: boolean;
  /** Extra classes on the outer wrapper. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Root test ID on the outer wrapper; suffixes listed in the docs. */
  testID?: string;
  /** Extra wrapper style merged last. */
  style?: ViewStyle;
}

/**
 * ToneBottomTabBar: floating glass bottom navigation capsule over a bottom
 * edge feather, wrapping `nsh/base` `Tabs`/`Tab` roving keyboard focus,
 * selected role state and the native traveling active pill indicator.
 */
export function ToneBottomTabBar(props: ToneBottomTabBarProps): JSX.Element {
  const look = bottomTabBarLook({
    position: () => resolveBottomTabBarPosition(props.position),
    locale: () => props.locale,
    ariaLabel: () => resolveBottomTabBarLabel(props.ariaLabel, props.locale),
    itemsCount: () => props.items.length,
    style: () => props.style,
  });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const tabId = (id: string) => (props.testID ? `${props.testID}-tab-${id}` : undefined);

  const select = (id: string) => {
    if (id !== props.activeId) props.onChange(id);
  };

  const itemState = (item: ToneBottomTabItem): { active: boolean; disabled: boolean } => ({
    active: item.id === props.activeId,
    disabled: !!item.disabled,
  });

  const liquid = useLiquidPill<string>({
    active: () => props.activeId,
    items: () => props.items.map((item) => ({ value: item.id, disabled: item.disabled })),
    enabled: () => true,
    motion: () => look.pillMotion,
    onScrub: (id) => select(id),
    pillStyle: () => look.pillStyle,
    testID: () => base("pill"),
  });

  const badgeNode = (item: ToneBottomTabItem): JSX.Element | null => {
    const badge = resolveBottomTabBarBadge(item.badge);
    if (badge.kind === "dot") {
      return (
        <View
          testID={props.testID ? `${tabId(item.id) ?? ""}-badge-dot` : undefined}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.badgeDotStyle}
        />
      );
    }
    if (badge.kind === "count") {
      return (
        <View
          testID={props.testID ? `${tabId(item.id) ?? ""}-badge` : undefined}
          style={look.badgeCountStyle}
        >
          <Text
            testID={props.testID ? `${tabId(item.id) ?? ""}-badge-text` : undefined}
            style={look.badgeTextStyle}
          >
            {badge.text}
          </Text>
        </View>
      );
    }
    return null;
  };

  const wrapper = (): JSX.Element => (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.wrapStyle}
    >
      {look.showEdge ? (
        <View
          testID={base("edge")}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={look.edgeLayerStyle}
        >
          {look.edgeSliceCount > 0 ? (
            <>
              <View testID={base("edge-slice-0")} style={look.edgeSliceStyle(0)} />
              <View testID={base("edge-slice-1")} style={look.edgeSliceStyle(1)} />
              <View testID={base("edge-slice-2")} style={look.edgeSliceStyle(2)} />
              <View testID={base("edge-slice-3")} style={look.edgeSliceStyle(3)} />
            </>
          ) : null}
        </View>
      ) : null}
      <View testID={base("nav")} role="navigation" accessibilityLabel={look.label} style={look.navStyle}>
        <View
          style={{ position: "relative", width: "100%" }}
          ref={liquid.rowRef}
          {...liquid.panHandlers}
          panActivation={liquid.panActivation}
        >
        <Tabs
          testID={base("tabs")}
          orientation="horizontal"
          accessibilityLabel={props.ariaLabel !== undefined && props.ariaLabel !== null ? props.ariaLabel : undefined}
          style={look.listStyle}
        >
          {() => (
            <>
              {liquid.pill()}
              {props.items.map((item) => {
            const st = itemState(item);
            return (
              <Tab
                testID={tabId(item.id)}
                selected={st.active}
                disabled={st.disabled}
                onPress={() => select(item.id)}
                onLayout={(e) => liquid.onItemLayout(item.id, e.bounds)}
                style={look.itemStyle(st)}
                focusVisibleStyle={look.focusVisibleStyle}
              >
                <View testID={props.testID ? `${tabId(item.id) ?? ""}-icon` : undefined} style={look.iconBoxStyle}>
                  {item.icon === undefined ? (
                    <ToneIcon name="square" size={16} strokeWidth={TONE_ICON_STROKE} absoluteStrokeWidth tint={look.iconTint(st)} />
                  ) : typeof item.icon === "string" ? (
                    <ToneIcon name={item.icon as ToneIconName} size={16} strokeWidth={TONE_ICON_STROKE} absoluteStrokeWidth tint={look.iconTint(st)} />
                  ) : (
                    item.icon
                  )}
                  {badgeNode(item)}
                </View>
                <Text testID={props.testID ? `${tabId(item.id) ?? ""}-label` : undefined} style={look.labelStyle(st)}>
                  {item.label}
                </Text>
              </Tab>
            );
          })}
            </>
          )}
        </Tabs>
        </View>
      </View>
    </View>
  );

  return (
    <>
      <If when={look.isFixed}>
        {() => (
          <Overlay testID={base("overlay")} style={look.overlayStyle}>
            {wrapper()}
          </Overlay>
        )}
      </If>
      <If when={!look.isFixed}>{() => wrapper()}</If>
    </>
  );
}

export const BottomTabBar = ToneBottomTabBar;
export type BottomTabBarProps = ToneBottomTabBarProps;
export default ToneBottomTabBar;
