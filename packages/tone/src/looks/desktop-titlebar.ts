/**
 * Desktop titlebar look: `ToneDesktopTitlebar` (catalog "Desktop Titlebar"
 * 桌面端标题栏, registry item `mobile`, source module `mobile.tsx`).
 *
 * A 38pt (`tone-titlebar-h`) crisp glass-bar chrome (`tone-bg` paper, 1pt
 * `tone-rail` bottom rule, bar hairline shadow `tone-glass-bar-shadow`) that
 * spans the window's top: full width, row, vertically centred, clipped, with
 * 12pt horizontal padding and 12pt gap between the left, centre search and
 * right clusters; `select-none`; dims to 0.75 when the window is unfocused
 * (`focused = false`). The bar marks itself as a window drag region.
 *
 * Left cluster (min-width 0, 8pt gap):
 *  - macOS traffic lights: a 78pt (`tone-traffic-lights-w`) non-dragging
 *    spacer (`-traffic-lights`, `data-native-traffic-lights`) when
 *    `nativeTrafficLights` (default), or three 12pt circles (`-dot-close`,
 *    `-dot-minimize`, `-dot-zoom`) with 8pt gaps and 4pt start padding:
 *    1pt `tone-border`, filled `tone-danger` / `tone-warning` / `tone-success`
 *    while focused, `tone-bg-muted` while unfocused; hidden from
 *    accessibility;
 *  - the optional `left` node (non-dragging row, 4pt gap, no shrink);
 *  - the title block: a min-width-0 baseline row with an 8pt gap holding the
 *    title (13pt semibold ink, single-line ellipsis) and an optional sub-
 *    title (13pt muted, ellipsis; hidden below the `sm` 640pt width, i.e.
 *    shown at window widths of 640pt and up).
 *
 * Centre: when `searchPlaceholder` is given, a 26pt-tall command-search
 * trigger (`-search`) that stretches (`flex 1`), 120–300pt wide, 12pt
 * horizontal padding, 8pt gap, `radii.sm` (6pt) continuous corners, 1pt
 * `tone-border`, `tone-bg-subtle` fill, 13pt `tone-ink-muted`
 * copy; leading 12pt `search` icon tinted `tone-ink-faint`; trailing
 * `ToneKbd variant="plain"` shortcut chip (`-search-shortcut`, default `⌘K`,
 * `tone-ink-faint`, hidden below `sm`); hover swaps to
 * `tone-border-hover` edge and `tone-ink` copy over the 160ms control
 * transition (`out`); the Tone focus halo; pressing calls `onSearchClick`.
 *
 * Right cluster (non-dragging row, 6pt gap, no shrink): the optional `right`
 * node, then on `windows` a 4pt-start-margin controls group separated by a
 * 1pt `tone-border-subtle` start rule with 6pt start padding holding three
 * 24×28pt buttons (`-minimize`, `-maximize`, `-close`; `radii.sm` corners,
 * `tone-ink-muted` glyphs 12pt `minus`, 10pt `square`, 12pt `x`)
 * that hover to `tone-bg-hover` fill + ink (close: `tone-danger-solid`
 * fill + `on-danger` glyph), draw the Tone focus halo and call
 * `onMinimize` / `onMaximize` / `onClose`; their accessible names are
 * 最小化 / 最大化 / 关闭 in zh, `Minimize` / `Maximize` / `Close` in en.
 * `platform` `"none"` draws neither traffic lights nor window controls.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { TONE_DURATIONS } from "../motion";
import { focusRing, read, toneColor, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type DesktopTitlebarPlatform = "macos" | "windows" | "none";

export interface DesktopTitlebarLookOptions {
  platform?: Live<DesktopTitlebarPlatform | undefined>;
  nativeTrafficLights?: Live<boolean | undefined>;
  focused?: Live<boolean | undefined>;
  /** Window width used for the `sm` (640pt) breakpoint (pass `windowSize().width`). */
  viewportWidth?: Live<number | undefined>;
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface DesktopTitlebarLabels {
  minimize: string;
  maximize: string;
  close: string;
}

/** Bar height (`--tone-titlebar-h = 38px`). */
export const TITLEBAR_HEIGHT = 38;
/** Native traffic lights spacer width (`--tone-traffic-lights-w = 78px`). */
export const TITLEBAR_TRAFFIC_LIGHTS_WIDTH = 78;
/** Simulated traffic light diameter (`h-3 w-3 = 12pt`). */
export const TITLEBAR_DOT_SIZE = 12;
/** Gap between simulated dots and between the dots' start inset and cluster (`gap-2`). */
export const TITLEBAR_DOT_GAP = 8;
/** Start padding of the simulated traffic lights row (`ps-1 = 4pt`). */
export const TITLEBAR_DOT_PAD_START = 4;
/** Dot border (`border`, 1pt). */
export const TITLEBAR_DOT_BORDER = 1;
/** Bar horizontal padding (`px-3 = 12pt`). */
export const TITLEBAR_PAD_X = 12;
/** Gap between bar clusters (`gap-3 = 12pt`). */
export const TITLEBAR_GAP = 12;
/** Bottom rule (`border-b`, 1pt). */
export const TITLEBAR_BORDER_BOTTOM = 1;
/** Left cluster gap (`gap-2 = 8pt`). */
export const TITLEBAR_LEFT_GAP = 8;
/** Left node row gap (`gap-1 = 4pt`). */
export const TITLEBAR_LEFT_NODE_GAP = 4;
/** Title/subtitle gap (`gap-2 = 8pt`). */
export const TITLEBAR_TITLE_GAP = 8;
/** Right cluster gap (`gap-1.5 = 6pt`). */
export const TITLEBAR_RIGHT_GAP = 6;
/** Right controls group start margin (`ms-1 = 4pt`) and start padding (`ps-1.5 = 6pt`). */
export const TITLEBAR_CONTROLS_MARGIN_START = 4;
export const TITLEBAR_CONTROLS_PAD_START = 6;
/** Window control button size (`h-6 w-7 = 24 × 28pt`). */
export const TITLEBAR_CONTROL_HEIGHT = 24;
export const TITLEBAR_CONTROL_WIDTH = 28;
/** Window control glyph sizes: minus 12, square 10, x 12. */
export const TITLEBAR_MINIMIZE_ICON_SIZE = 12;
export const TITLEBAR_MAXIMIZE_ICON_SIZE = 10;
export const TITLEBAR_CLOSE_ICON_SIZE = 12;
/** Search trigger height (`h-[26px]`), max width (`max-w-[300px]`), min width (`min-w-[120px]`). */
export const TITLEBAR_SEARCH_HEIGHT = 26;
export const TITLEBAR_SEARCH_MAX_WIDTH = 300;
export const TITLEBAR_SEARCH_MIN_WIDTH = 120;
/** Search trigger padding (`px-3 = 12pt`), inner gap (`gap-1.5 = 6pt`). */
export const TITLEBAR_SEARCH_PAD_X = 12;
export const TITLEBAR_SEARCH_INNER_GAP = 6;
/** Search icon size (`12pt`) and inner gap (`gap-2 = 8pt` between icon and placeholder). */
export const TITLEBAR_SEARCH_ICON_SIZE = 12;
/** Search copy size and subtitle/title size (`--tone-text-sm`). */
export const TITLEBAR_FONT_SIZE = 13;
/** Bar title weight (`font-semibold = 600`) and search/control weight (`font-medium = 500`). */
export const TITLEBAR_TITLE_WEIGHT = 600;
export const TITLEBAR_MEDIUM_WEIGHT = 500;
/** Unfocused bar opacity (`opacity-75`). */
export const TITLEBAR_UNFOCUSED_OPACITY = 0.75;
/** Subtitle / shortcut / window controls show at this window width and up (`sm:`, 640pt). */
export const TITLEBAR_SM_BREAKPOINT = 640;
/** Colour transition duration (`transition-colors`: 160ms control `out`). */
export const TITLEBAR_TRANSITION_MS = TONE_DURATIONS.control ?? 160;
/** Default search shortcut chip copy. */
export const TITLEBAR_DEFAULT_SHORTCUT = "⌘K";

/** Platform resolution: anything other than `windows` / `none` is macOS. */
export function resolveTitlebarPlatform(platform?: string | null): DesktopTitlebarPlatform {
  if (platform === "windows" || platform === "none") return platform;
  return "macos";
}

/** Localized window control names: 最小化 / 最大化 / 关闭 for `zh*`, else Minimize / Maximize / Close. */
export function resolveDesktopTitlebarLabels(locale?: string | null): DesktopTitlebarLabels {
  if (isChineseLocale(locale ?? undefined)) {
    return { minimize: "最小化", maximize: "最大化", close: "关闭" };
  }
  return { minimize: "Minimize", maximize: "Maximize", close: "Close" };
}

/** Bar opacity for the focus state: 1 focused, 0.75 unfocused. */
export function titlebarFocusOpacity(focused: boolean): number {
  return focused ? 1 : TITLEBAR_UNFOCUSED_OPACITY;
}

/** Whether the `sm`-gated pieces (subtitle, shortcut chip) show at `viewportWidth` (`>= 640pt`). */
export function titlebarShowsWide(viewportWidth?: number | null): boolean {
  return typeof viewportWidth === "number" && Number.isFinite(viewportWidth) && viewportWidth >= TITLEBAR_SM_BREAKPOINT;
}

/** Simulated traffic light dot colour: danger / warning / success while focused, `tone-bg-muted` when unfocused. */
export function titlebarDotColor(index: 0 | 1 | 2, focused: boolean): string {
  if (!focused) return toneColor("tone-bg-muted");
  return toneColor(index === 0 ? "tone-danger" : index === 1 ? "tone-warning" : "tone-success");
}

/** Reactive desktop titlebar look. */
export function desktopTitlebarLook(options: DesktopTitlebarLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const platform = () => resolveTitlebarPlatform(read(options.platform));
  const nativeLights = () => read(options.nativeTrafficLights, true) !== false;
  const focused = () => read(options.focused, true) !== false;
  const wide = () => titlebarShowsWide(read(options.viewportWidth));
  const locale = () => read(options.locale);
  const fontSize = () => m().text.sm ?? TITLEBAR_FONT_SIZE;
  const barHeight = () => {
    const v = toneNum("tone-titlebar-h");
    return v > 0 ? v : TITLEBAR_HEIGHT;
  };
  const lightsWidth = () => {
    const v = toneNum("tone-traffic-lights-w");
    return v > 0 ? v : TITLEBAR_TRAFFIC_LIGHTS_WIDTH;
  };
  const chromeTransition = () =>
    transitionStyle(axis, "background-color, border-color, color", {
      durationMs: TITLEBAR_TRANSITION_MS,
      easing: "out",
    });

  return {
    axis,
    /** Resolved platform (`macos` / `windows` / `none`). */
    get platform(): DesktopTitlebarPlatform {
      return platform();
    },
    /** Whether macOS reserves a native traffic-lights spacer (default true). */
    get nativeTrafficLights(): boolean {
      return nativeLights();
    },
    /** Whether the window is focused. */
    get focused(): boolean {
      return focused();
    },
    /** Whether `sm`-gated pieces show at the current window width. */
    get wide(): boolean {
      return wide();
    },
    /** Resolved window control names. */
    get labels(): DesktopTitlebarLabels {
      return resolveDesktopTitlebarLabels(locale());
    },
    /** Resolved bar height in points (38). */
    get height(): number {
      return barHeight();
    },
    /** Bar: 38pt, full width, row centred, 12pt horizontal padding, 12pt gap, glass-bar paper (tone-bg fill, 1pt tone-rail bottom rule, bar hairline shadow), clipped, no text selection, opacity by focus. */
    get barStyle(): ViewStyle {
      return {
        width: "100%",
        height: barHeight(),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: TITLEBAR_GAP,
        paddingHorizontal: TITLEBAR_PAD_X,
        borderBottomWidth: TITLEBAR_BORDER_BOTTOM,
        borderBottomColor: toneColor("tone-rail"),
        backgroundColor: toneColor("tone-bg"),
        boxShadow: toneFinishes().glass.barShadow,
        overflow: "hidden",
        userSelect: "none",
        opacity: titlebarFocusOpacity(focused()),
        ...(read(options.style) ?? {}),
      };
    },
    /** Left cluster: min-width 0, row centred, 8pt gap, shrinks. */
    get leftClusterStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TITLEBAR_LEFT_GAP,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    /** Native traffic lights spacer: 78pt wide, full height, no shrink, non-dragging. */
    get nativeLightsStyle(): ViewStyle {
      return {
        width: lightsWidth(),
        height: barHeight(),
        alignSelf: "stretch",
        flexShrink: 0,
      };
    },
    /** Simulated traffic lights row: 78pt wide, no shrink, row centred, 8pt gap, 4pt start padding. */
    get simulatedLightsStyle(): ViewStyle {
      return {
        width: lightsWidth(),
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: TITLEBAR_DOT_GAP,
        paddingStart: TITLEBAR_DOT_PAD_START,
      };
    },
    /** One simulated traffic light dot: 12pt circle, 1pt tone-border ring, focus-dependent fill. */
    dotStyle(index: 0 | 1 | 2): ViewStyle {
      return {
        width: TITLEBAR_DOT_SIZE,
        height: TITLEBAR_DOT_SIZE,
        borderRadius: TITLEBAR_DOT_SIZE / 2,
        borderWidth: TITLEBAR_DOT_BORDER,
        borderColor: toneColor("tone-border"),
        backgroundColor: titlebarDotColor(index, focused()),
      };
    },
    /** Optional left node row: no shrink, row centred, 4pt gap. */
    get leftNodeStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: TITLEBAR_LEFT_NODE_GAP,
      };
    },
    /** Title block: min-width 0, baseline row, 8pt gap. */
    get titleBlockStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "baseline",
        gap: TITLEBAR_TITLE_GAP,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    /** Title: 13pt / 600 ink, single line ellipsis. */
    get titleStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        fontWeight: TITLEBAR_TITLE_WEIGHT,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
    /** Subtitle: 13pt muted, single line ellipsis, shown from the `sm` breakpoint (`>= 640pt`). */
    get subtitleStyle(): TextStyle {
      return {
        fontSize: fontSize(),
        fontWeight: 400,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      } as TextStyle;
    },
    /** Whether the subtitle is laid out at the current window width. */
    get showSubtitle(): boolean {
      return wide();
    },
    /** Whether the search shortcut chip is laid out at the current window width. */
    get showShortcut(): boolean {
      return wide();
    },
    /** Search trigger: stretches (flex 1), 120–300pt, 26pt tall, 12pt horizontal padding, 8pt gap, 6pt continuous corners, 1pt tone-border, subtle fill, colour transition; hidden when no placeholder. */
    get searchStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: TITLEBAR_SEARCH_MIN_WIDTH,
        maxWidth: TITLEBAR_SEARCH_MAX_WIDTH,
        height: TITLEBAR_SEARCH_HEIGHT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: TITLEBAR_SEARCH_INNER_GAP,
        paddingHorizontal: TITLEBAR_SEARCH_PAD_X,
        borderRadius: m().radii.sm ?? 6,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...chromeTransition(),
      };
    },
    /** Search hover: `tone-border-hover` edge, ink copy. */
    get searchHoverStyle(): ViewStyle {
      return {
        borderColor: toneColor("tone-border-hover"),
      };
    },
    /** Search text colour (muted at rest; hover leaves the base colour and hoverStyle may override through colour transitions not needed in NSH). */
    searchTextStyle(hovered: boolean): TextStyle {
      return {
        fontSize: fontSize(),
        fontWeight: 400,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-muted"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
        ...chromeTransition(),
      } as TextStyle;
    },
    /** Search leading row: min-width 0, row centred, 6pt gap. */
    get searchLeadingStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: TITLEBAR_SEARCH_INNER_GAP,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    /** Search icon tint (`tone-ink-faint`). */
    get searchIconTint(): string {
      return toneColor("tone-ink-faint");
    },
    /** Search shortcut chip: no shrink, plain kbd text in faint ink, hidden below `sm`. */
    get searchShortcutStyle(): ViewStyle {
      return {
        flexShrink: 0,
      };
    },
    /** Right cluster: no shrink, row centred, 6pt gap. */
    get rightClusterStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        gap: TITLEBAR_RIGHT_GAP,
      };
    },
    /** Windows controls group: 4pt start margin, 6pt start padding, 1pt tone-border-subtle start rule, row centred, muted glyphs. */
    get controlsGroupStyle(): ViewStyle {
      return {
        marginStart: TITLEBAR_CONTROLS_MARGIN_START,
        paddingStart: TITLEBAR_CONTROLS_PAD_START,
        borderStartWidth: 1,
        borderStartColor: toneColor("tone-border-subtle"),
        flexDirection: "row",
        alignItems: "center",
      };
    },
    /** Window control button face: 24×28pt centred, 6pt continuous corners, colour transition. */
    get controlStyle(): ViewStyle {
      const r = m().radii.sm ?? 6;
      return {
        width: TITLEBAR_CONTROL_WIDTH,
        height: TITLEBAR_CONTROL_HEIGHT,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: r,
        borderCurve: "continuous",
        ...chromeTransition(),
      };
    },
    /** Control hover fill: subtle `tone-bg-hover` (+ ink glyph), or danger solid + on-danger for close. */
    controlHoverStyle(close: boolean): ViewStyle {
      return close
        ? { backgroundColor: toneColor("tone-danger-solid") }
        : { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Control glyph tint at rest (`tone-ink-muted`) or while hovering (ink, or on-danger for close). */
    controlTint(close: boolean, hovered: boolean): string {
      if (hovered) return toneColor(close ? "tone-ink-on-danger" : "tone-ink");
      return toneColor("tone-ink-muted");
    },
    /** Control focus halo. */
    get controlFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Search focus halo. */
    get searchFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
  };
}

export type DesktopTitlebarLook = ReturnType<typeof desktopTitlebarLook>;
