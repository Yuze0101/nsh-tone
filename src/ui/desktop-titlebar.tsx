/**
 * ToneDesktopTitlebar — Tone UI's desktop window titlebar on NSH `View`,
 * `nsh/base` `Button`, `ToneIcon` and `ToneKbd` (catalog "Desktop Titlebar"
 * 桌面端标题栏, registry item `mobile`, source module `mobile.tsx`, bucket B
 * composite).
 *
 * A 38pt (`tone-titlebar-h`) `tone-glass-bar` chrome: `tone-bg` paper, 1pt
 * `tone-rail` bottom rule, bar hairline shadow, 12pt horizontal padding,
 * 12pt gap, clipped, non-selectable, opacity 1 focused / 0.75 unfocused. The
 * row is `accessibilityLabel`-less by default and holds three clusters:
 *
 * Left (`-left-cluster`): on `macos`, either the 78pt native traffic-lights
 * spacer (`-traffic-lights`, hidden from accessibility) with
 * `nativeTrafficLights` (default), or three 12pt simulated dots
 * (`-dots` → `-dot-close`, `-dot-minimize`, `-dot-zoom`; 1pt `tone-border`,
 * danger / warning / success while focused, muted while unfocused, hidden
 * from accessibility); the optional `left` node (`-left`); and the title
 * block (`-title-block`) with the title (`-title`, 13pt/600 ink, ellipsis)
 * and, from the `sm` 640pt window width, the subtitle (`-subtitle`, 13pt
 * muted, ellipsis).
 *
 * Centre: with `searchPlaceholder` a 26pt-tall command-search button
 * (`-search`) that stretches to 120–300pt, 6pt corners, 1pt `tone-border`,
 * `tone-bg-subtle` fill, a 12pt `search` icon in
 * `tone-ink-faint`, the 13pt placeholder text (`-search-text`,
 * muted; ink while hovered) and, at `sm` and up, a plain `ToneKbd` chip
 * (`-search-shortcut`, `searchShortcut`, default `⌘K`) in
 * `tone-ink-faint`; hover swaps the edge to `tone-border-hover` and
 * the copy to ink; pressing calls `onSearchClick`.
 *
 * Right (`-right-cluster`): the optional `right` node (`-right`) and, on
 * `windows`, a controls group (`-controls`) after a 1pt `tone-border-subtle`
 * start rule holding three 24×28pt window buttons (`-minimize`, `-maximize`,
 * `-close`; `minus` 12pt, `square` 10pt, `x` 12pt glyphs in
 * `tone-ink-muted` that hover to `tone-bg-hover` + ink, and
 * close to `tone-danger-solid` + `on-danger`) named 最小化 / 最大化 / 关闭
 * (zh) or `Minimize` / `Maximize` / `Close` (en) and calling `onMinimize` /
 * `onMaximize` / `onClose`. `platform="none"` draws neither.
 *
 * Window drag regions (`data-tauri-drag-region`, `WebkitAppRegion`) have no
 * NSH counterpart: the bar is a plain View, so the embedding desktop window
 * decides its own drag region. `viewportWidth` (NSH addition; pass
 * `windowSize().width`) drives the `sm` breakpoint; `class` / `className` /
 * `testID` / `style` are NSH additions too.
 */
import { locale as nshLocale, signal, Text, View, windowSize, type JSX, type ViewStyle } from "nsh";
import { Button } from "nsh/base";
import {
  TITLEBAR_CLOSE_ICON_SIZE,
  TITLEBAR_MAXIMIZE_ICON_SIZE,
  TITLEBAR_MINIMIZE_ICON_SIZE,
  TITLEBAR_SEARCH_ICON_SIZE,
  desktopTitlebarLook,
  type DesktopTitlebarPlatform,
  type Live,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneKbd } from "./kbd";

export {
  TITLEBAR_BORDER_BOTTOM,
  TITLEBAR_CLOSE_ICON_SIZE,
  TITLEBAR_CONTROL_HEIGHT,
  TITLEBAR_CONTROLS_MARGIN_START,
  TITLEBAR_CONTROLS_PAD_START,
  TITLEBAR_CONTROL_WIDTH,
  TITLEBAR_DEFAULT_SHORTCUT,
  TITLEBAR_DOT_BORDER,
  TITLEBAR_DOT_GAP,
  TITLEBAR_DOT_PAD_START,
  TITLEBAR_DOT_SIZE,
  TITLEBAR_FONT_SIZE,
  TITLEBAR_GAP,
  TITLEBAR_HEIGHT,
  TITLEBAR_LEFT_GAP,
  TITLEBAR_LEFT_NODE_GAP,
  TITLEBAR_MAXIMIZE_ICON_SIZE,
  TITLEBAR_MEDIUM_WEIGHT,
  TITLEBAR_MINIMIZE_ICON_SIZE,
  TITLEBAR_PAD_X,
  TITLEBAR_RIGHT_GAP,
  TITLEBAR_SEARCH_HEIGHT,
  TITLEBAR_SEARCH_ICON_SIZE,
  TITLEBAR_SEARCH_INNER_GAP,
  TITLEBAR_SEARCH_MAX_WIDTH,
  TITLEBAR_SEARCH_MIN_WIDTH,
  TITLEBAR_SEARCH_PAD_X,
  TITLEBAR_SM_BREAKPOINT,
  TITLEBAR_TITLE_GAP,
  TITLEBAR_TITLE_WEIGHT,
  TITLEBAR_TRAFFIC_LIGHTS_WIDTH,
  TITLEBAR_TRANSITION_MS,
  TITLEBAR_UNFOCUSED_OPACITY,
  desktopTitlebarLook,
  resolveDesktopTitlebarLabels,
  resolveTitlebarPlatform,
  titlebarDotColor,
  titlebarFocusOpacity,
  titlebarShowsWide,
} from "../looks";
export type {
  DesktopTitlebarLabels,
  DesktopTitlebarLook,
  DesktopTitlebarLookOptions,
  DesktopTitlebarPlatform,
} from "../looks";

export interface ToneDesktopTitlebarProps {
  /** Window / document title (13pt semibold ink, ellipsis). */
  title?: string;
  /** Optional subtitle after the title (13pt muted, ellipsis, hidden below 640pt). */
  subtitle?: string;
  /** Optional node in the left cluster after the traffic lights (non-dragging, 4pt gap). */
  left?: JSX.Element | JSX.Element[];
  /** Command-search placeholder; when set, the centre search trigger is shown. */
  searchPlaceholder?: string;
  /** Shell shortcut shown in the search trigger's plain kbd chip (default `⌘K`, hidden below 640pt). */
  searchShortcut?: string;
  /** Search trigger pressed. */
  onSearchClick?: () => void;
  /** Optional node in the right cluster before the window controls. */
  right?: JSX.Element | JSX.Element[];
  /** `macos` (default): traffic lights; `windows`: window controls; `none`: neither. */
  platform?: DesktopTitlebarPlatform;
  /** On macOS, reserve a clean 78pt native spacer (default true) instead of painting simulated dots. */
  nativeTrafficLights?: boolean;
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
  /** Window focus: dims the bar to 0.75 and greys the simulated dots when false. */
  focused?: boolean;
  /** Copy locale for the window control names（最小化 / 最大化 / 关闭 vs Minimize / Maximize / Close）；falls back to NSH `locale()`. */
  locale?: string;
  /** Window width used for the 640pt `sm` breakpoint (NSH addition; defaults to `windowSize().width`). */
  viewportWidth?: number;
  /** Extra classes on the bar. */
  class?: string;
  /** Extra classes (alias of `class`). */
  className?: string;
  /** Bar test id; suffixes listed in the docs. */
  testID?: string;
  /** Extra bar style merged last. */
  style?: Live<ViewStyle | undefined>;
}

/**
 * ToneDesktopTitlebar: the desktop window titlebar with macOS traffic
 * lights or Windows window controls, title / subtitle, optional nodes and
 * the centre command-search trigger.
 */
export function ToneDesktopTitlebar(props: ToneDesktopTitlebarProps): JSX.Element {
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const look = desktopTitlebarLook({
    platform: () => props.platform,
    nativeTrafficLights: () => props.nativeTrafficLights,
    focused: () => props.focused,
    viewportWidth: () => {
      if (props.viewportWidth !== undefined) return props.viewportWidth;
      const w = windowSize();
      return w && typeof w.width === "number" ? w.width : undefined;
    },
    locale: () => props.locale ?? (nshLocale() as string | undefined),
    style: props.style,
  });
  const searchHovered = signal(false);
  const minimizeHovered = signal(false);
  const maximizeHovered = signal(false);
  const closeHovered = signal(false);

  const hasSearch = (): boolean => typeof props.searchPlaceholder === "string" && props.searchPlaceholder.length > 0;
  // Reactive tint getters (view re-renders keep these live through the accessors below).

  const control = (
    kind: "minimize" | "maximize" | "close",
    hovered: () => boolean,
    setHovered: (v: boolean) => void,
    onPress: (() => void) | undefined,
  ): JSX.Element => {
    const close = kind === "close";
    const size =
      kind === "minimize"
        ? TITLEBAR_MINIMIZE_ICON_SIZE
        : kind === "maximize"
          ? TITLEBAR_MAXIMIZE_ICON_SIZE
          : TITLEBAR_CLOSE_ICON_SIZE;
    const icon = kind === "minimize" ? "minus" : kind === "maximize" ? "square" : "x";
    return (
      <Button
        testID={base(kind)}
        accessibilityLabel={look.labels[kind]}
        onPress={() => onPress?.()}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={look.controlStyle}
        hoverStyle={look.controlHoverStyle(close)}
        focusVisibleStyle={look.controlFocusStyle}
      >
        <If when={hovered()}>
          {() => (
            <ToneIcon
              testID={base(`${kind}-icon`)}
              name={icon}
              size={size}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.controlTint(close, true)}
            />
          )}
        </If>
        <If when={!hovered()}>
          {() => (
            <ToneIcon
              testID={base(`${kind}-icon`)}
              name={icon}
              size={size}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.controlTint(close, false)}
            />
          )}
        </If>
      </Button>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      role="toolbar"
      style={look.barStyle}
    >
      <View testID={base("left-cluster")} style={look.leftClusterStyle}>
        <If when={look.platform === "macos"}>
          {() => (
            <If when={look.nativeTrafficLights}>
              {() => (
                <View
                  testID={base("traffic-lights")}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  style={look.nativeLightsStyle}
                />
              )}
            </If>
          )}
        </If>
        <If when={look.platform === "macos" && !look.nativeTrafficLights}>
          {() => (
            <View
              testID={base("dots")}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              style={look.simulatedLightsStyle}
            >
              <View testID={base("dot-close")} style={look.dotStyle(0)} />
              <View testID={base("dot-minimize")} style={look.dotStyle(1)} />
              <View testID={base("dot-zoom")} style={look.dotStyle(2)} />
            </View>
          )}
        </If>
        <If when={props.left !== undefined}>
          {() => (
            <View testID={base("left")} style={look.leftNodeStyle}>
              {props.left}
            </View>
          )}
        </If>
        <If when={props.title !== undefined || props.subtitle !== undefined}>
          {() => (
            <View testID={base("title-block")} style={look.titleBlockStyle}>
              <If when={props.title !== undefined}>
                {() => (
                  <Text testID={base("title")} style={look.titleStyle}>
                    {props.title}
                  </Text>
                )}
              </If>
              <If when={props.subtitle !== undefined && look.showSubtitle}>
                {() => (
                  <Text testID={base("subtitle")} style={look.subtitleStyle}>
                    {props.subtitle}
                  </Text>
                )}
              </If>
            </View>
          )}
        </If>
      </View>

      <If when={hasSearch()}>
        {() => (
          <Button
            testID={base("search")}
            accessibilityLabel={props.searchPlaceholder}
            onPress={() => props.onSearchClick?.()}
            onMouseEnter={() => searchHovered.set(true)}
            onMouseLeave={() => searchHovered.set(false)}
            style={look.searchStyle}
            hoverStyle={look.searchHoverStyle}
            focusVisibleStyle={look.searchFocusStyle}
          >
            <View style={{ ...look.searchLeadingStyle, alignSelf: "stretch" }}>
              <ToneIcon
                name="search"
                size={TITLEBAR_SEARCH_ICON_SIZE}
                strokeWidth={TONE_ICON_STROKE}
                absoluteStrokeWidth
                tint={look.searchIconTint}
              />
              <Text testID={base("search-text")} style={look.searchTextStyle(searchHovered())}>
                {props.searchPlaceholder}
              </Text>
            </View>
            <If when={look.showShortcut && (props.searchShortcut ?? "⌘K").length > 0}>
              {() => (
                <ToneKbd
                  testID={base("search-shortcut")}
                  variant="plain"
                  size="md"
                  label={props.searchShortcut ?? "⌘K"}
                  style={look.searchShortcutStyle}
                />
              )}
            </If>
          </Button>
        )}
      </If>

      <View testID={base("right-cluster")} style={look.rightClusterStyle}>
        <If when={props.right !== undefined}>
          {() => (
            <View testID={base("right")} style={look.leftNodeStyle}>
              {props.right}
            </View>
          )}
        </If>
        <If when={look.platform === "windows"}>
          {() => (
            <View testID={base("controls")} style={look.controlsGroupStyle}>
              {control("minimize", minimizeHovered, (v) => minimizeHovered.set(v), props.onMinimize)}
              {control("maximize", maximizeHovered, (v) => maximizeHovered.set(v), props.onMaximize)}
              {control("close", closeHovered, (v) => closeHovered.set(v), props.onClose)}
            </View>
          )}
        </If>
      </View>
    </View>
  );
}

export const DesktopTitlebar = ToneDesktopTitlebar;
export type DesktopTitlebarProps = ToneDesktopTitlebarProps;
export default ToneDesktopTitlebar;
