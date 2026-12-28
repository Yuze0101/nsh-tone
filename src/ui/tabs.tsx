/**
 * ToneTabs — Tone UI's tabs on `nsh/base` `Tabs` and `Tab`.
 *
 * A declarative tab list with two looks: `segmented` (recessed track with a
 * raised thumb on a liquid droplet flight behind the selected tab, draggable
 * across enabled tabs) and `underline` (hairline track with a 2pt ink bar on
 * the selected tab). Controlled or internal value, optional leading icons,
 * disabled tabs, horizontal or vertical orientation, and optional panel
 * content rendered for the active tab.
 */
import { signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Tab, Tabs } from "nsh/base";
import {
  read,
  tabLabelStyle,
  tabLook,
  tabsIndicatorStyle,
  tabsListStyle,
  toneColor,
  underlineTabsListStyle,
  useLookAxis,
  type Live,
} from "../looks";
import { ToneIcon, type ToneIconName } from "../icons";
import { useLiquidPill } from "./liquid-pill";

export interface ToneTabItem {
  id: string;
  label: string;
  icon?: ToneIconName;
  disabled?: boolean;
  /** Panel content shown while this tab is active. */
  content?: JSX.Element;
}

export interface ToneTabsProps {
  /** Tabs in order. */
  items: ReadonlyArray<ToneTabItem>;
  /** Controlled active tab id. */
  value?: string;
  /** Initial active tab while `value` is not set (default the first enabled tab). */
  defaultValue?: string;
  /** NSH-style change event. */
  onChange?: (e: { value: string }) => void;
  /** Tone-style change callback with the active tab id. */
  onValueChange?: (value: string) => void;
  /** `segmented` (default) recessed track + thumb, or `underline` hairline + ink bar. */
  variant?: "segmented" | "underline";
  /** Direction the list runs (default `"horizontal"`): picks arrow keys and layout. */
  orientation?: "horizontal" | "vertical";
  /** Accessible name of the tab list. */
  accessibilityLabel?: string;
  /** Root id; tabs `${testID}-tab-${id}`, active panel `${testID}-panel`. */
  testID?: string;
  /** Extra list style. */
  style?: Live<ViewStyle | undefined>;
  class?: string;
  /** Extra active panel style. */
  contentStyle?: ViewStyle;
  /** Extra indicator style (over the variant's). */
  indicatorStyle?: ViewStyle;
}

/**
 * ToneTabs: a Tone-styled tab list with optional panels, wrapping
 * `nsh/base` `Tabs`/`Tab` keyboard, indicator travel and selection behavior.
 */
export function ToneTabs(props: ToneTabsProps) {
  const firstEnabled = () => props.items.find((item) => !item.disabled)?.id ?? "";
  const internal = signal(props.defaultValue ?? firstEnabled());
  const value = () => (props.value !== undefined ? props.value : internal());
  const variant = () => props.variant ?? "segmented";
  const orientation = () => props.orientation ?? "horizontal";

  const select = (id: string) => {
    if (props.value === undefined) internal.set(id);
    props.onChange?.({ value: id });
    props.onValueChange?.(id);
  };

  const axis = useLookAxis();
  const reducedMotion = () => axis.motion.state().reduced;
  const liquid = (): boolean =>
    variant() === "segmented" && orientation() === "horizontal" && !reducedMotion() && props.indicatorStyle === undefined;

  const liquidPill = useLiquidPill<string>({
    active: () => value(),
    items: () => props.items.map((item) => ({ value: item.id, disabled: item.disabled })),
    enabled: () => true,
    motion: () => !reducedMotion(),
    onScrub: (id) => select(id),
    pillStyle: () => tabsIndicatorStyle(),
    testID: () => (props.testID ? `${props.testID}-pill` : undefined),
  });

  const indicator = (): ViewStyle => ({
    ...(variant() === "underline" || liquid() ? {} : tabsIndicatorStyle()),
    ...(props.indicatorStyle ?? {}),
  });
  const indicatorClass = () =>
    variant() === "underline" && !props.indicatorStyle
      ? orientation() === "vertical"
        ? "right-0 w-0.5 rounded-full bg-foreground"
        : "bottom-0 h-0.5 rounded-full bg-foreground"
      : undefined;

  // Segmented horizontal tabs with full motion host the list chrome on `Tabs` and the row + drag surface in an inner View (Tabs forwards no pan props).
  const listChromeStyle = (): ViewStyle => {
    const base: ViewStyle =
      variant() === "underline" ? underlineTabsListStyle(orientation()) : tabsListStyle();
    if (!liquid()) {
      const vertical = orientation() === "vertical" && variant() === "segmented";
      return {
        ...base,
        ...(vertical ? { flexDirection: "column", alignItems: "stretch" } : {}),
        ...(read(props.style) ?? {}),
      };
    }
    const { flexDirection: _fd, alignItems: _ai, gap: _gap, ...chrome } = base;
    return { ...chrome, position: "relative", ...(read(props.style) ?? {}) };
  };
  const listRowStyle = (): ViewStyle => ({
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    gap: tabsListStyle().gap,
  });

  const activeItem = () => props.items.find((item) => item.id === value());

  const tabNodes = (): JSX.Element => (
    <>
      {props.items.map((item) => {
        const selected = value() === item.id;
        const look = tabLook({ selected, disabled: () => !!item.disabled, underline: variant() === "underline" });
        return (
          <Tab
            testID={props.testID ? `${props.testID}-tab-${item.id}` : undefined}
            selected={selected}
            disabled={item.disabled}
            onPress={() => select(item.id)}
            onLayout={liquid() ? (e) => liquidPill.onItemLayout(item.id, e.bounds) : undefined}
            class={look.class}
            style={look.style}
            hoverStyle={look.hoverStyle}
            activeStyle={look.activeStyle}
            selectedStyle={look.selectedStyle}
            focusVisibleStyle={look.focusVisibleStyle}
            disabledStyle={look.disabledStyle}
            hitSlop={look.hitSlop}
          >
            {item.icon ? (
              <ToneIcon
                name={item.icon}
                size={14}
                tint={toneColor(item.disabled ? "tone-ink-disabled" : selected ? "tone-ink" : "tone-ink-muted")}
              />
            ) : null}
            <Text style={tabLabelStyle({ selected, disabled: () => !!item.disabled })}>{item.label}</Text>
          </Tab>
        );
      })}
    </>
  );

  return (
    <View style={{ gap: 10 }}>
      <Tabs
        testID={props.testID}
        orientation={orientation()}
        accessibilityLabel={props.accessibilityLabel}
        style={listChromeStyle()}
        class={props.class}
        indicatorClass={indicatorClass()}
        indicatorStyle={indicator()}
      >
        {() =>
          liquid() ? (
            <View
              ref={liquidPill.rowRef}
              {...liquidPill.panHandlers}
              panActivation={liquidPill.panActivation}
              style={listRowStyle()}
            >
              {liquidPill.pill()}
              {tabNodes()}
            </View>
          ) : (
            tabNodes()
          )
        }
      </Tabs>
      {activeItem()?.content !== undefined ? (
        <View
          testID={props.testID ? `${props.testID}-panel` : undefined}
          role="tabpanel"
          accessibilityLabel={activeItem()?.label}
          style={{ ...(props.contentStyle ?? {}) }}
        >
          {activeItem()?.content}
        </View>
      ) : null}
    </View>
  );
}

export default ToneTabs;
