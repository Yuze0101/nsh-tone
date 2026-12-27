/**
 * ToneAppShell — Tone UI's standard application frame (catalog "App Shell"
 * 应用框架, registry item `navigation`, source module `shells`) on NSH
 * `View`, `Text`, `Scroll` with `ToneSheet`, `ToneBottomTabBar`, `ToneIcon`
 * and `ToneButton`.
 *
 * Layout: a `tone-bg` row holding an optional desktop sidebar (`surface`
 * fill, 1pt `tone-rail` end rule, 48pt header, 12pt padded scroll content,
 * 12pt footer above a subtle rule; `sidebarWidth` 240pt or 64pt when
 * collapsed), the main column (optional 48pt header bar with a
 * `tone-border-subtle` rule and an inspector trigger when the inspector is
 * in a sheet; a centered content well capped by `maxWidth` with 24pt page
 * padding when `padded`; children; and the mobile bottom tab bar while in the
 * mobile layout), and an optional right inspector column (`surface` fill,
 * 1pt `tone-border` start rule, 48pt header with title and close button,
 * 16pt padded scroll; collapses to 0pt when closed). Below 768pt (or with
 * `forceMobile`) the frame switches to the mobile layout: the sidebar moves
 * into a left `ToneSheet` opened from a 44pt menu button, the header becomes
 * a 48pt mobile header bar with title/subtitle and back/right slots, and
 * below 1024pt the inspector renders in a right `ToneSheet` (controlled or
 * internal open state) opened by the 44pt inspector trigger.
 *
 * NSH deviations are documented in the source header of `looks/app-shell.ts`
 * and the API docs: no skip-to-content link (web-only); `viewTransition` is
 * accepted and ignored; the desktop header is a plain `tone-bg` bar instead
 * of a scroll-crystallizing glass header (the main column is not a window
 * scroll container); the inspector trigger uses `sliders-horizontal` because
 * the bundled Lucide subset has no `panel-right`; `role="main"` is omitted
 * because NSH has no main landmark role (the well carries `nativeID` only);
 * `locale` selects the zh/en reader labels; `forceMobile`, `mainId`,
 * `testID`, `style`, `class` / `className` are NSH additions.
 */
import {
  Scroll,
  signal,
  Text,
  View,
  windowSize,
  locale as nshLocale,
  type JSX,
  type ViewStyle,
} from "nsh";
import {
  appShellLook,
  APP_SHELL_HEADER_PAD_X,
  APP_SHELL_ICON_BUTTON_SIZE,
  resolveAppShellLabels,
  shouldUseAppShellMobile,
  shouldUseAppShellSheetInspector,
  type Live,
  type ToneAppShellMaxWidth,
} from "../looks/app-shell";
import { toneColor } from "../looks/common";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { BOTTOM_TAB_BAR_FIXED } from "../looks/bottom-tab-bar";
import {
  ToneBottomTabBar,
  type ToneBottomTabItem,
} from "./bottom-tab-bar";
import { ToneSheet } from "./sheet";

export type { ToneAppShellMaxWidth };

let appShellMainCounter = 0;

export interface ToneAppShellProps {
  /** Desktop sidebar content (e.g. `ToneSidebarNav`); on narrow windows degrades to a left sheet unless `mobileSidebarDrawer={false}`. */
  sidebar?: JSX.Element | JSX.Element[] | string;
  /** Desktop sidebar header slot. */
  sidebarHeader?: JSX.Element | JSX.Element[] | string;
  /** Desktop sidebar footer slot. */
  sidebarFooter?: JSX.Element | JSX.Element[] | string;
  /** Desktop sidebar width in points (default 240; 64 when collapsed). */
  sidebarWidth?: number;
  /** Render the desktop sidebar in compact icon-rail width (64pt). */
  sidebarCollapsed?: boolean;
  /** Expose a mobile left drawer for the sidebar on narrow windows (default true). */
  mobileSidebarDrawer?: boolean;
  /** Controlled open state for the mobile sidebar drawer. */
  mobileSidebarOpen?: boolean;
  /** Change handler for the mobile sidebar drawer. */
  onMobileSidebarOpenChange?: (open: boolean) => void;
  /** Title of the mobile sidebar drawer sheet. */
  mobileSidebarTitle?: string;
  /** Right-hand inspector / detail panel slot (desktop column, compact right sheet). */
  inspector?: JSX.Element | JSX.Element[] | string;
  /** Heading rendered in the inspector header. */
  inspectorTitle?: string;
  /** Desktop inspector width in points (default 300). */
  inspectorWidth?: number;
  /** Controlled open state for the inspector panel (defaults open on desktop; sheet-controlled below 1024pt). */
  inspectorOpen?: boolean;
  /** Close handler for the inspector panel. */
  onInspectorClose?: () => void;
  /** Desktop header content. */
  header?: JSX.Element | JSX.Element[] | string;
  /** Mobile title rendered in the mobile header bar (falls back to `header` when omitted). */
  mobileTitle?: JSX.Element | JSX.Element[] | string;
  /** Mobile subtitle rendered in the mobile header bar. */
  mobileSubtitle?: JSX.Element | JSX.Element[] | string;
  /** Mobile header left slot (overrides the default back/menu button). */
  mobileHeaderLeft?: JSX.Element | JSX.Element[] | string;
  /** Mobile header right slot (overrides the default inspector trigger). */
  mobileHeaderRight?: JSX.Element | JSX.Element[] | string;
  /** Mobile header back button handler. */
  onMobileBack?: () => void;
  /** Mobile bottom tab bar items. */
  mobileTabs?: ReadonlyArray<ToneBottomTabItem>;
  /** Active mobile tab id. */
  activeMobileTabId?: string;
  /** Mobile tab selection handler (the bar renders only when given with `mobileTabs`). */
  onMobileTabChange?: (id: string) => void;
  /** Explicit `nativeID` of the main landmark; auto `tone-main-N` when omitted. */
  mainId?: string;
  /** Main content container max-width constraint (default `"xl"`; `full` is unbounded). */
  maxWidth?: ToneAppShellMaxWidth;
  /** Apply default page padding to the main content well (default true). */
  padded?: boolean;
  /** Force mobile (`true`) or desktop (`false`) layout; unset reads the window width breakpoints. */
  forceMobile?: boolean;
  /** Fill a parent box (`height: 100%`, internal scroll) instead of the full window height. */
  contained?: boolean;
  /** Accepted for parity: NSH has no CSS view-transition anchor names. */
  viewTransition?: boolean;
  /** Locale for zh/en reader labels; falls back to NSH `locale()`. */
  locale?: Live<string | undefined>;
  /** Extra classes on the root. */
  class?: string;
  className?: string;
  /** Extra classes on the main content well. */
  mainClassName?: string;
  /** Root test ID; suffixes `-sidebar`, `-sidebar-header`, `-sidebar-scroll`, `-sidebar-footer`, `-header`, `-main`, `-inspector`, `-inspector-header`, `-inspector-title`, `-inspector-close`, `-inspector-scroll`, `-mobile-header`, `-mobile-title`, `-mobile-subtitle`, `-menu`, `-back`, `-inspector-trigger`, `-sidebar-sheet`, `-inspector-sheet`, `-tabs`. */
  testID?: string;
  /** Extra root style merged last. */
  style?: Live<ViewStyle | undefined>;
  children?: JSX.Element | JSX.Element[];
}

/**
 * ToneAppShell: the standard application frame with desktop sidebar, header,
 * main content well, right inspector and mobile sidebar/inspector sheets and
 * bottom tab bar.
 */
export function ToneAppShell(props: ToneAppShellProps) {
  const autoMainId = `tone-main-${++appShellMainCounter}`;
  const internalSidebarOpen = signal(false);
  const internalInspectorOpen = signal(false);

  const base = (suffix: string): string | undefined =>
    props.testID ? `${props.testID}-${suffix}` : undefined;
  const locale = (): string => (props.locale !== undefined ? (typeof props.locale === "function" ? props.locale() : props.locale) : nshLocale()) ?? "en";
  const labels = () => resolveAppShellLabels(locale());

  const isMobile = (): boolean => shouldUseAppShellMobile(props.forceMobile, windowSize().width);
  const useSheetInspector = (): boolean =>
    shouldUseAppShellSheetInspector(props.forceMobile, windowSize().width);

  const hasSidebar = (): boolean =>
    props.sidebar !== undefined ||
    props.sidebarHeader !== undefined ||
    props.sidebarFooter !== undefined;
  const hasInspector = (): boolean => props.inspector !== undefined;
  const enableMobileSidebarDrawer = (): boolean =>
    hasSidebar() && props.mobileSidebarDrawer !== false;
  const hasMobileTabs = (): boolean =>
    Boolean(props.mobileTabs && props.mobileTabs.length > 0 && props.onMobileTabChange);
  const hasInspectorTrigger = (): boolean => hasInspector() && useSheetInspector();
  const inspectorTitleText = (): string => props.inspectorTitle ?? labels().inspector;

  // ---- Sidebar drawer state ----
  const sidebarDrawerOpen = (): boolean =>
    props.mobileSidebarOpen !== undefined ? props.mobileSidebarOpen : internalSidebarOpen();
  const setSidebarDrawerOpen = (next: boolean): void => {
    if (props.mobileSidebarOpen === undefined) internalSidebarOpen.set(next);
    props.onMobileSidebarOpenChange?.(next);
  };

  // ---- Inspector open state ----
  const desktopInspectorOpen = (): boolean =>
    props.inspectorOpen !== undefined ? props.inspectorOpen : true;
  const sheetInspectorOpen = (): boolean =>
    props.inspectorOpen !== undefined ? props.inspectorOpen : internalInspectorOpen();
  const openSheetInspector = (): void => {
    if (props.inspectorOpen === undefined) internalInspectorOpen.set(true);
  };
  const closeSheetInspector = (): void => {
    if (props.inspectorOpen === undefined) internalInspectorOpen.set(false);
    props.onInspectorClose?.();
  };

  const look = appShellLook({
    sidebarWidth: () => props.sidebarWidth,
    sidebarCollapsed: () => props.sidebarCollapsed,
    inspectorWidth: () => props.inspectorWidth,
    inspectorOpen: desktopInspectorOpen,
    maxWidth: () => props.maxWidth,
    padded: () => props.padded,
    contained: () => props.contained,
    mobile: isMobile,
    style: () => (typeof props.style === "function" ? props.style() : props.style),
  });

  const iconButton = (
    testID: string | undefined,
    label: string,
    icon: "menu" | "sliders-horizontal" | "arrow-left" | "x",
    onPress: () => void,
    expanded?: boolean
  ): JSX.Element => (
    <View
      testID={testID}
      role="button"
      accessibilityLabel={label}
      accessibilityState={expanded !== undefined ? { expanded } : undefined}
      focusable
      onPress={onPress}
      style={look.iconButtonStyle}
      hoverStyle={look.iconButtonHoverStyle}
      focusVisibleStyle={look.iconButtonFocusVisibleStyle}
    >
      <ToneIcon
        name={icon}
        size={18}
        strokeWidth={TONE_ICON_STROKE}
        absoluteStrokeWidth
        tint={toneColor("tone-ink")}
      />
    </View>
  );

  // Menu trigger (mobile header) opens the sidebar drawer.
  const mobileMenuTrigger = (): JSX.Element | null =>
    enableMobileSidebarDrawer()
      ? iconButton(base("menu"), labels().openMenu, "menu", () => setSidebarDrawerOpen(true), sidebarDrawerOpen())
      : null;

  // Inspector trigger opens the compact inspector sheet (header bars).
  const sheetInspectorTrigger = (): JSX.Element | null =>
    hasInspectorTrigger()
      ? iconButton(
          base("inspector-trigger"),
          props.inspectorTitle ?? labels().openInspector,
          "sliders-horizontal",
          () => openSheetInspector(),
          sheetInspectorOpen()
        )
      : null;

  // ---- Desktop header bar ----
  const desktopHeader = (): JSX.Element | null => {
    const hasHeader = props.header !== undefined;
    const trigger = sheetInspectorTrigger();
    if (!hasHeader && !trigger) return null;
    return (
      <View testID={base("header")} role="header" style={look.headerBarStyle(Boolean(trigger))}>
        <View style={look.headerContentStyle}>{props.header}</View>
        {trigger}
      </View>
    );
  };

  // ---- Mobile header bar ----
  const mobileHeader = (): JSX.Element | null => {
    const hasTitle = props.mobileTitle !== undefined;
    const menu = props.mobileHeaderLeft !== undefined || props.onMobileBack !== undefined ? null : mobileMenuTrigger();
    const trigger = sheetInspectorTrigger();
    if (!hasTitle && !menu && !trigger && props.header === undefined && props.mobileHeaderLeft === undefined && props.mobileHeaderRight === undefined && props.onMobileBack === undefined) {
      return null;
    }
    const left =
      props.mobileHeaderLeft !== undefined
        ? props.mobileHeaderLeft
        : props.onMobileBack !== undefined
          ? iconButton(base("back"), labels().back, "arrow-left", () => props.onMobileBack?.())
          : menu;
    const right = props.mobileHeaderRight !== undefined ? props.mobileHeaderRight : trigger;
    return (
      <View testID={base("mobile-header")} role="header" style={look.mobileHeaderStyle}>
        {left !== null && left !== undefined ? <View style={look.mobileSlotStyle}>{left}</View> : null}
        <View style={look.mobileTitleBlockStyle}>
          {hasTitle ? (
            typeof props.mobileTitle === "string" ? (
              <Text testID={base("mobile-title")} style={look.mobileTitleStyle}>
                {props.mobileTitle}
              </Text>
            ) : (
              <View testID={base("mobile-title")} style={look.mobileTitleBlockStyle}>
                {props.mobileTitle}
              </View>
            )
          ) : (
            props.header
          )}
          {props.mobileSubtitle !== undefined ? (
            typeof props.mobileSubtitle === "string" ? (
              <Text testID={base("mobile-subtitle")} style={look.mobileSubtitleStyle}>
                {props.mobileSubtitle}
              </Text>
            ) : (
              <View testID={base("mobile-subtitle")} style={look.mobileTitleBlockStyle}>
                {props.mobileSubtitle}
              </View>
            )
          ) : null}
        </View>
        {right !== null && right !== undefined ? <View style={look.mobileSlotStyle}>{right}</View> : null}
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.className, props.class].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      {/* Desktop sidebar */}
      <If when={!isMobile() && hasSidebar()}>
        {() => (
          <View testID={base("sidebar")} style={look.sidebarStyle}>
            <If when={props.sidebarHeader !== undefined}>
              {() => (
                <View testID={base("sidebar-header")} style={look.sidebarHeaderStyle}>
                  <View style={look.sidebarHeaderInnerStyle}>{props.sidebarHeader}</View>
                </View>
              )}
            </If>
            <Scroll testID={base("sidebar-scroll")} style={look.sidebarScrollStyle}>
              {props.sidebar}
            </Scroll>
            <If when={props.sidebarFooter !== undefined}>
              {() => (
                <View testID={base("sidebar-footer")} style={look.sidebarFooterStyle}>
                  {props.sidebarFooter}
                </View>
              )}
            </If>
          </View>
        )}
      </If>

      {/* Main column */}
      <View testID={base("main-column")} style={look.mainColumnStyle}>
        <If when={isMobile()}>{() => mobileHeader()}</If>
        <If when={!isMobile()}>{() => desktopHeader()}</If>

        <View
          testID={base("main")}
          nativeID={props.mainId ?? autoMainId}
          class={props.mainClassName}
          style={look.mainStyle}
        >
          {props.children}
        </View>

        <If when={isMobile() && hasMobileTabs() && props.mobileTabs !== undefined && props.onMobileTabChange !== undefined}>
          {() => (
            <ToneBottomTabBar
              testID={base("tabs")}
              items={props.mobileTabs!}
              activeId={props.activeMobileTabId ?? props.mobileTabs![0]?.id ?? ""}
              onChange={(id: string) => props.onMobileTabChange?.(id)}
              position={props.contained ? "sticky" : BOTTOM_TAB_BAR_FIXED}
              locale={locale()}
            />
          )}
        </If>
      </View>

      {/* Desktop inspector column */}
      <If when={!isMobile() && hasInspector() && !useSheetInspector()}>
        {() => (
          <View
            testID={base("inspector")}
            role="region"
            accessibilityLabel={props.inspectorTitle ?? labels().inspector}
            accessibilityState={{ expanded: desktopInspectorOpen() }}
            style={look.inspectorStyle(desktopInspectorOpen())}
          >
            <View style={look.inspectorInnerStyle}>
              <If when={props.inspectorTitle !== undefined || props.onInspectorClose !== undefined}>
                {() => (
                  <View testID={base("inspector-header")} style={look.inspectorHeaderStyle}>
                    <Text testID={base("inspector-title")} style={look.inspectorTitleStyle}>
                      {props.inspectorTitle ?? ""}
                    </Text>
                    <If when={props.onInspectorClose !== undefined}>
                      {() =>
                        iconButton(
                          base("inspector-close"),
                          labels().closeInspector,
                          "x",
                          () => props.onInspectorClose?.()
                        )
                      }
                    </If>
                  </View>
                )}
              </If>
              <Scroll testID={base("inspector-scroll")} style={look.inspectorScrollStyle}>
                {props.inspector}
              </Scroll>
            </View>
          </View>
        )}
      </If>

      {/* Mobile sidebar left sheet */}
      <If when={enableMobileSidebarDrawer()}>
        {() => (
          <ToneSheet
            testID={base("sidebar-sheet")}
            open={sidebarDrawerOpen()}
            side="left"
            title={props.mobileSidebarTitle}
            onOpenChange={(e) => setSidebarDrawerOpen(e.open)}
          >
            <View style={look.sheetBodyStyle}>
              <If when={props.sidebarHeader !== undefined}>
                {() => (
                  <View testID={base("sidebar-sheet-header")} style={look.sheetHeaderStyle}>
                    {props.sidebarHeader}
                  </View>
                )}
              </If>
              <View style={look.sheetSidebarStyle}>{props.sidebar}</View>
              <If when={props.sidebarFooter !== undefined}>
                {() => (
                  <View testID={base("sidebar-sheet-footer")} style={look.sheetFooterStyle}>
                    {props.sidebarFooter}
                  </View>
                )}
              </If>
            </View>
          </ToneSheet>
        )}
      </If>

      {/* Compact inspector right sheet */}
      <If when={hasInspector() && useSheetInspector()}>
        {() => (
          <ToneSheet
            testID={base("inspector-sheet")}
            open={sheetInspectorOpen()}
            side="right"
            title={props.inspectorTitle}
            onOpenChange={(e) => {
              if (!e.open) closeSheetInspector();
              else if (props.inspectorOpen === undefined) internalInspectorOpen.set(true);
            }}
          >
            <View style={look.sheetInspectorBodyStyle}>{props.inspector}</View>
          </ToneSheet>
        )}
      </If>
    </View>
  );
}

export type AppShellProps = ToneAppShellProps;
export const AppShell = ToneAppShell;
export default ToneAppShell;

export {
  APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT,
  APP_SHELL_HEADER_MIN_HEIGHT,
  APP_SHELL_HEADER_PAD_X,
  APP_SHELL_HEADER_PAD_Y,
  APP_SHELL_ICON_BUTTON_SIZE,
  APP_SHELL_INSPECTOR_CLOSE_SIZE,
  APP_SHELL_INSPECTOR_PAD,
  APP_SHELL_INSPECTOR_WIDTH,
  APP_SHELL_MAIN_PAD,
  APP_SHELL_MAIN_PAD_MOBILE,
  APP_SHELL_MAX_WIDTHS,
  APP_SHELL_MOBILE_BREAKPOINT,
  APP_SHELL_SIDEBAR_COLLAPSED_WIDTH,
  APP_SHELL_SIDEBAR_PAD,
  APP_SHELL_SIDEBAR_WIDTH,
  appShellLook,
  resolveAppShellLabels,
  resolveAppShellMaxWidth,
  resolveAppShellSidebarWidth,
  shouldUseAppShellMobile,
  shouldUseAppShellSheetInspector,
} from "../looks/app-shell";
export type {
  AppShellLookOptions,
  ToneAppShellLabels,
} from "../looks/app-shell";
