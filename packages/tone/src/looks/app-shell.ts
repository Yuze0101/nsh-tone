/**
 * App shell look: `ToneAppShell` (catalog "App Shell" 应用框架, registry item
 * `navigation`, source module `shells`, pattern on `nsh` `View`/`Text`/`Scroll`
 * with `ToneSheet`, `ToneBottomTabBar`, `ToneIcon` and `ToneButton`).
 *
 * Tone's standard application frame: a `tone-bg` row with an optional desktop
 * sidebar (surface fill, 1pt `tone-rail` end rule, 48pt header row, 12pt
 * padded scroll, 12pt footer above a subtle rule; `sidebarWidth` 240pt or
 * 64pt when collapsed), a desktop main column (48pt header bar with a
 * `tone-border-subtle` rule, `maxWidth` content well 640/768/1024/1280pt or
 * full, 24pt page padding), an optional right inspector column (surface fill,
 * 1pt `tone-border` start rule, 48pt header with title and close button, 16pt
 * padded scroll, hidden at width 0 when closed) and an optional mobile bottom
 * tab bar. Below 768pt (or `forceMobile`) the frame uses a mobile layout: a
 * 48pt mobile header (menu button opening the sidebar in a left `ToneSheet`,
 * title/subtitle, right slot) and the inspector in a right `ToneSheet` below
 * 1024pt.
 *
 * Pure helpers: `resolveAppShellLabels`, `resolveAppShellMaxWidth`,
 * `resolveAppShellSidebarWidth`, `shouldUseAppShellMobile`,
 * `shouldUseAppShellSheetInspector`.
 *
 * NSH deviations: no skip-to-content link (web-only); no view-transition
 * anchor classes (`viewTransition` accepted and ignored); the desktop header
 * is a plain `tone-bg` bar rather than a scroll-crystallizing glass header
 * because the shell main column is not a window scroll container; the
 * inspector trigger icon is `sliders-horizontal` (the bundled Lucide subset
 * has no `panel-right`).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { windowSize } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
export type { Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

/** Desktop sidebar width in points (Tone default 240). */
export const APP_SHELL_SIDEBAR_WIDTH = 240;
/** Collapsed desktop sidebar width (icon rail, 64pt). */
export const APP_SHELL_SIDEBAR_COLLAPSED_WIDTH = 64;
/** Desktop right inspector width in points (Tone default 300). */
export const APP_SHELL_INSPECTOR_WIDTH = 300;
/** Window width below which the frame switches to the mobile layout (`md`). */
export const APP_SHELL_MOBILE_BREAKPOINT = 768;
/** Window width below which the inspector moves into a right-hand sheet (`lg`). */
export const APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT = 1024;
/** Header bar / sidebar header minimum height (`min-h-12`). */
export const APP_SHELL_HEADER_MIN_HEIGHT = 48;
/** Header horizontal padding in points. */
export const APP_SHELL_HEADER_PAD_X = 16;
/** Header vertical padding in points (`py-1.5`). */
export const APP_SHELL_HEADER_PAD_Y = 6;
/** Sidebar content / footer padding in points (`p-3`). */
export const APP_SHELL_SIDEBAR_PAD = 12;
/** Inspector body padding in points (`p-4`). */
export const APP_SHELL_INSPECTOR_PAD = 16;
/** Main content page padding in points (`px-6 pt-6 pb-6`). */
export const APP_SHELL_MAIN_PAD = 24;
/** Main content mobile padding in points. */
export const APP_SHELL_MAIN_PAD_MOBILE = 16;
/** Header icon button size (44pt touch target). */
export const APP_SHELL_ICON_BUTTON_SIZE = 44;
/** Inspector header close button size. */
export const APP_SHELL_INSPECTOR_CLOSE_SIZE = 32;

export type ToneAppShellMaxWidth = "sm" | "md" | "lg" | "xl" | "full";

/** Content well max widths for `maxWidth` (`full` is unbounded). */
export const APP_SHELL_MAX_WIDTHS: Record<Exclude<ToneAppShellMaxWidth, "full">, number> = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
};

/** Copy resolved per locale. */
export interface ToneAppShellLabels {
  /** Reader name of the mobile menu button. */
  openMenu: string;
  /** Reader name of the inspector trigger button. */
  openInspector: string;
  /** Reader name of the inspector close button. */
  closeInspector: string;
  /** Default reader name of the inspector column. */
  inspector: string;
  /** Reader name of the mobile back button. */
  back: string;
}

export function resolveAppShellLabels(locale?: string | null): ToneAppShellLabels {
  if (isChineseLocale(locale ?? "en")) {
    return {
      openMenu: "打开导航菜单",
      openInspector: "打开检查器面板",
      closeInspector: "关闭检查器",
      inspector: "检查器",
      back: "返回",
    };
  }
  return {
    openMenu: "Open navigation menu",
    openInspector: "Open inspector panel",
    closeInspector: "Close inspector",
    inspector: "Inspector",
    back: "Back",
  };
}

/** Resolves the content well max width (`full` → `undefined`). */
export function resolveAppShellMaxWidth(maxWidth?: ToneAppShellMaxWidth | null): number | undefined {
  if (maxWidth === "full") return undefined;
  return APP_SHELL_MAX_WIDTHS[maxWidth ?? "xl"] ?? APP_SHELL_MAX_WIDTHS.xl;
}

/** Resolves the desktop sidebar width: 64pt when collapsed, else `sidebarWidth` (240). */
export function resolveAppShellSidebarWidth(
  sidebarWidth: number | undefined,
  sidebarCollapsed: boolean | undefined
): number {
  if (sidebarCollapsed) return APP_SHELL_SIDEBAR_COLLAPSED_WIDTH;
  const w = sidebarWidth ?? APP_SHELL_SIDEBAR_WIDTH;
  return Number.isFinite(w) && w > 0 ? w : APP_SHELL_SIDEBAR_WIDTH;
}

/** Whether the frame uses the mobile layout: `forceMobile`, or window width below 768pt. */
export function shouldUseAppShellMobile(
  forceMobile: boolean | undefined,
  windowWidth?: number | null
): boolean {
  if (forceMobile === true) return true;
  if (forceMobile === false) return false;
  return typeof windowWidth === "number" && Number.isFinite(windowWidth) && windowWidth < APP_SHELL_MOBILE_BREAKPOINT;
}

/** Whether the inspector renders in a right sheet: forced mobile, or below 1024pt (unless forced desktop). */
export function shouldUseAppShellSheetInspector(
  forceMobile: boolean | undefined,
  windowWidth?: number | null
): boolean {
  if (forceMobile === true) return true;
  if (forceMobile === false) return false;
  return typeof windowWidth === "number" && Number.isFinite(windowWidth) && windowWidth < APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT;
}

export interface AppShellLookOptions {
  sidebarWidth?: Live<number | undefined>;
  sidebarCollapsed?: Live<boolean | undefined>;
  inspectorWidth?: Live<number | undefined>;
  inspectorOpen?: Live<boolean | undefined>;
  maxWidth?: Live<ToneAppShellMaxWidth | undefined>;
  padded?: Live<boolean | undefined>;
  contained?: Live<boolean | undefined>;
  mobile?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function appShellLook(options: AppShellLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const mobile = () => !!read(options.mobile);
  const contained = () => !!read(options.contained);
  const padded = () => read(options.padded, true) !== false;
  const sidebarCollapsed = () => !!read(options.sidebarCollapsed);
  const sidebarWidth = () => resolveAppShellSidebarWidth(read(options.sidebarWidth), sidebarCollapsed());
  const inspectorWidth = () => {
    const w = read(options.inspectorWidth) ?? APP_SHELL_INSPECTOR_WIDTH;
    return Number.isFinite(w) && w > 0 ? w : APP_SHELL_INSPECTOR_WIDTH;
  };
  const inspectorOpen = () => read(options.inspectorOpen, true) !== false;
  const maxWidth = () => resolveAppShellMaxWidth(read(options.maxWidth, "xl"));

  return {
    axis,
    get mobile(): boolean {
      return mobile();
    },
    get sidebarWidth(): number {
      return sidebarWidth();
    },
    get inspectorWidth(): number {
      return inspectorWidth();
    },
    get inspectorOpen(): boolean {
      return inspectorOpen();
    },
    /** Root frame: row, full width, clipped, `tone-bg`; full window height unless contained. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flex: 1,
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg"),
        ...(contained() ? { height: "100%" } : { minHeight: windowSize().height }),
        ...(read(options.style) ?? {}),
      };
    },
    /** Desktop sidebar: resolved width, surface fill, 1pt rail end rule, column. */
    get sidebarStyle(): ViewStyle {
      return {
        width: sidebarWidth(),
        flexShrink: 0,
        flexDirection: "column",
        backgroundColor: toneColor("tone-bg-surface"),
        borderEndWidth: 1,
        borderEndColor: toneColor("tone-rail"),
        minHeight: 0,
        ...(contained() ? { height: "100%" } : {}),
      };
    },
    get sidebarHeaderStyle(): ViewStyle {
      return {
        minHeight: APP_SHELL_HEADER_MIN_HEIGHT,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        paddingHorizontal: APP_SHELL_HEADER_PAD_X,
        paddingVertical: APP_SHELL_HEADER_PAD_Y,
      };
    },
    get sidebarHeaderInnerStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get sidebarScrollStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        padding: APP_SHELL_SIDEBAR_PAD,
      };
    },
    get sidebarFooterStyle(): ViewStyle {
      return {
        flexShrink: 0,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        padding: APP_SHELL_SIDEBAR_PAD,
      };
    },
    /** Main column: fills the remaining width, column layout, clipped. */
    get mainColumnStyle(): ViewStyle {
      return {
        flex: 1,
        minWidth: 0,
        flexDirection: "column",
        ...(contained() ? { minHeight: 0, overflow: "hidden" } : {}),
      };
    },
    /** Desktop header bar: 48pt row, hairline bottom rule, `tone-bg` fill. */
    headerBarStyle(withTrigger: boolean): ViewStyle {
      const px = withTrigger ? APP_SHELL_HEADER_PAD_X : 20;
      return {
        minHeight: APP_SHELL_HEADER_MIN_HEIGHT,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: px,
        paddingVertical: APP_SHELL_HEADER_PAD_Y,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg"),
      };
    },
    get headerContentStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    /** Main content well: centered, max width from `maxWidth`, page padding when padded. */
    get mainStyle(): ViewStyle {
      const pad = padded()
        ? {
            paddingHorizontal: mobile() ? APP_SHELL_MAIN_PAD_MOBILE : APP_SHELL_MAIN_PAD,
            paddingTop: APP_SHELL_MAIN_PAD,
            paddingBottom: APP_SHELL_MAIN_PAD,
          }
        : {};
      const cap = maxWidth();
      return {
        flex: 1,
        width: "100%",
        minWidth: 0,
        alignSelf: "center",
        ...(cap !== undefined ? { maxWidth: cap } : {}),
        ...pad,
      };
    },
    /** Desktop inspector column: `inspectorWidth` when open, 0 when closed; 1pt start rule when open. */
    inspectorStyle(open: boolean): ViewStyle {
      return {
        width: open ? inspectorWidth() : 0,
        flexShrink: 0,
        flexDirection: "column",
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-surface"),
        borderStartWidth: open ? 1 : 0,
        borderStartColor: toneColor("tone-border"),
        ...(contained() ? { height: "100%" } : {}),
      };
    },
    get inspectorInnerStyle(): ViewStyle {
      return {
        width: inspectorWidth(),
        flexGrow: 1,
        flexDirection: "column",
        minHeight: 0,
      };
    },
    get inspectorHeaderStyle(): ViewStyle {
      return {
        minHeight: APP_SHELL_HEADER_MIN_HEIGHT,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        paddingHorizontal: APP_SHELL_HEADER_PAD_X,
        paddingVertical: APP_SHELL_HEADER_PAD_Y,
      };
    },
    get inspectorTitleStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get inspectorScrollStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minHeight: 0,
        padding: APP_SHELL_INSPECTOR_PAD,
      };
    },
    /** Mobile header bar: 48pt row with menu/back, title block and trailing slot. */
    get mobileHeaderStyle(): ViewStyle {
      return {
        minHeight: APP_SHELL_HEADER_MIN_HEIGHT,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg"),
      };
    },
    get mobileTitleBlockStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0, flexDirection: "column", gap: 0 };
    },
    get mobileTitleStyle(): TextStyle {
      return {
        fontSize: m().text.base,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get mobileSubtitleStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get mobileSlotStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 4 };
    },
    /** 44pt header icon button (menu, back, inspector trigger). */
    get iconButtonStyle(): ViewStyle {
      return {
        width: APP_SHELL_ICON_BUTTON_SIZE,
        height: APP_SHELL_ICON_BUTTON_SIZE,
        minWidth: APP_SHELL_ICON_BUTTON_SIZE,
        minHeight: APP_SHELL_ICON_BUTTON_SIZE,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get iconButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get iconButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Small inspector close button in the desktop inspector header. */
    get closeButtonStyle(): ViewStyle {
      return {
        width: APP_SHELL_INSPECTOR_CLOSE_SIZE,
        height: APP_SHELL_INSPECTOR_CLOSE_SIZE,
        minWidth: APP_SHELL_INSPECTOR_CLOSE_SIZE,
        minHeight: APP_SHELL_INSPECTOR_CLOSE_SIZE,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get closeButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get closeButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Sidebar sheet body: full-height column with subtle rules around header and footer. */
    get sheetBodyStyle(): ViewStyle {
      return { flexDirection: "column", gap: 10, minHeight: 0 };
    },
    get sheetHeaderStyle(): ViewStyle {
      return {
        flexShrink: 0,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        paddingBottom: 10,
      };
    },
    get sheetSidebarStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minHeight: 0 };
    },
    get sheetFooterStyle(): ViewStyle {
      return {
        flexShrink: 0,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingTop: 10,
      };
    },
    /** Mobile inspector sheet body keeps the same vertical rhythm as the desktop body. */
    get sheetInspectorBodyStyle(): ViewStyle {
      return { flexDirection: "column", gap: 10 };
    },
    /** Shadow token accessor so the look can be checked without importing finishes. */
    get shadowCard(): string {
      return toneFinishes().elevation.shadowCard;
    },
  };
}
