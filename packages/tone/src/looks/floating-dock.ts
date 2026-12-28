/**
 * Floating dock look: `ToneFloatingDock` (catalog "Floating Dock" 悬浮栏,
 * registry item `mobile`, source module `mobile.tsx`).
 *
 * A floating glass capsule dock at `zIndex: tone-z-dock` (40): a wrapping row
 * (`gap: 6`, `8` from 640pt up, centred, shrink-wrapped to `fit-content`)
 * holding the navigation capsule (`role="navigation"`, `popover` paper, 1pt
 * `tone-border` light / `tone-border-strong` dark, `shadowPopover`, pill
 * corners 9999 continuous, 6pt padding, `gap: 4`, `overflow: visible`), an
 * optional morphing search capsule and an optional trailing action. Inside the
 * navigation capsule a `Tabs` list (`gap: 2`, `role="tablist"`) holds the tabs:
 * 44pt-min row items (`gap: 6`, `paddingVertical: 6`, `paddingHorizontal: 12`
 * / `minWidth: 44` with labels or from 640pt up; icon-only below 640pt:
 * `paddingHorizontal: 6`, `minWidth: 38`), pill corners continuous, hover
 * `tone-hover` fill on enabled inactive tabs, disabled dimmed to 0.45
 * (TONE-022 floor; Tone uses 40%). A tab shows a 16pt icon
 * (`-icon` slot 16×16, ink active / `tone-text-secondary` inactive) with an
 * optional badge — `true` → 6pt `tone-accent` dot at end −4 / top −2; positive
 * number → 18pt-min `tone-accent-solid` pill at end −8 / top −6 with
 * `on-accent` 12pt/600 tabular text (`99+` past 99) — and, when
 * `showLabels`, a nowrap 13pt label (600 ink active / 500 secondary inactive).
 * The active pill (Tabs indicator) is solid paper (`surface` light / `elevated`
 * dark, 1pt `tone-border` / dark `tone-border-strong`, `shadowXs`, pill
 * corners, absolute fill inside the selected tab) and travels natively on the
 * snappy spring. With `showLabels={false}` each tab carries a Tone tooltip
 * bubble (`popover`, 1pt `tone-border`, `radii.sm` 6pt corners, 8×4pt padding,
 * `shadowMd`, 12pt popover-foreground text).
 *
 * Search capsule: floating paper (`popover`, border, `shadowPopover`), pill
 * corners, 6pt padding, min height 56pt, `overflow: visible`, holding a 44pt
 * inner row (pill corners, clipped): closed 44pt wide with a 44pt round search
 * button (16pt `search` glyph, ink); open 220pt wide with the search button
 * narrowed to 34pt (muted glyph) followed by the fields row (grow, min width
 * 186pt, 4pt gap, 2pt end padding): a transparent Input (16pt zoom-safe under
 * 640pt, caption 14pt from 640pt up, ink text, `tone-text-faint` placeholder,
 * `tone-control-accent` caret) and a 44pt round close button (13pt `x`, muted
 * → ink on hover, both buttons hover `tone-hover` and press scale 0.95 under
 * full motion). Opening mounts the fields row at opacity 0 and x −6pt (opacity
 * only under reduced motion) and settles to opacity 1 / x 0 on the gentle
 * spring (320/34/1, 370ms; reduced 120ms ease-out; instant 0ms); closing fades
 * and slides the fields back over 110ms exit (reduced 120ms; instant 0ms)
 * before unmounting. Search copy: placeholder `Search...` / `搜索...` (or
 * `searchPlaceholder`), close label `Close search` / `关闭搜索`; the dock
 * landmark is `Floating navigation dock` / `悬浮导航栏` (or `ariaLabel`).
 */
import { windowSize, type InputStyle, type TextStyle, type ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS, toneSpringTimingFunction } from "../motion";
import { focusRing, read, toneColor, toneFinishes, toneNum, transitionStyle, useLookAxis, type Live } from "./common";

export interface FloatingDockItemState {
  active: boolean;
  disabled: boolean;
}

export interface FloatingDockBadgeState {
  kind: "none" | "dot" | "count";
  /** Text of a numeric badge (`99+` past 99), empty otherwise. */
  text: string;
}

export type FloatingDockSearchPhase = "hidden" | "entering" | "shown" | "exiting";

export interface FloatingDockLookOptions {
  itemsCount?: Live<number | undefined>;
  showLabels?: Live<boolean | undefined>;
  locale?: Live<string | undefined>;
  /** Already-resolved landmark name; when omitted it is resolved from `locale`. */
  ariaLabel?: Live<string | undefined>;
  /** Already-resolved search placeholder; when omitted it is resolved from `locale`. */
  searchPlaceholder?: Live<string | undefined>;
  searchOpen?: Live<boolean | undefined>;
  /** Window width in points (default NSH `windowSize().width`). */
  windowWidth?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
  navStyle?: Live<ViewStyle | undefined>;
  searchStyle?: Live<ViewStyle | undefined>;
}

export const FLOATING_DOCK_WRAP_GAP = 6;
export const FLOATING_DOCK_WRAP_GAP_WIDE = 8;
export const FLOATING_DOCK_NAV_GAP = 4;
export const FLOATING_DOCK_NAV_PAD = 6;
export const FLOATING_DOCK_BORDER_WIDTH = 1;
export const FLOATING_DOCK_LIST_GAP = 2;
export const FLOATING_DOCK_ITEM_MIN_HEIGHT = 44;
export const FLOATING_DOCK_ITEM_GAP = 6;
export const FLOATING_DOCK_ITEM_PAD_Y = 6;
export const FLOATING_DOCK_ITEM_PAD_X = 12;
export const FLOATING_DOCK_ITEM_PAD_X_COMPACT = 6;
export const FLOATING_DOCK_ITEM_MIN_WIDTH = 44;
export const FLOATING_DOCK_ITEM_MIN_WIDTH_COMPACT = 38;
export const FLOATING_DOCK_LABEL_SIZE = 13;
export const FLOATING_DOCK_LABEL_LINE_HEIGHT = 16;
export const FLOATING_DOCK_LABEL_WEIGHT = 500;
export const FLOATING_DOCK_LABEL_WEIGHT_ACTIVE = 600;
export const FLOATING_DOCK_ICON_SLOT = 16;
export const FLOATING_DOCK_ICON_SIZE = 16;
export const FLOATING_DOCK_BADGE_DOT_SIZE = 6;
export const FLOATING_DOCK_BADGE_DOT_END = -4;
export const FLOATING_DOCK_BADGE_DOT_TOP = -2;
export const FLOATING_DOCK_BADGE_HEIGHT = 18;
export const FLOATING_DOCK_BADGE_MIN_WIDTH = 18;
export const FLOATING_DOCK_BADGE_PAD_X = 4;
export const FLOATING_DOCK_BADGE_END = -8;
export const FLOATING_DOCK_BADGE_TOP = -6;
export const FLOATING_DOCK_BADGE_FONT_SIZE = 12;
export const FLOATING_DOCK_BADGE_FONT_WEIGHT = 600;
export const FLOATING_DOCK_BADGE_MAX = 99;
export const FLOATING_DOCK_DISABLED_OPACITY = 0.45;
export const FLOATING_DOCK_WIDE_BREAKPOINT = 640;
export const FLOATING_DOCK_PRESS_SCALE = 0.95;
export const FLOATING_DOCK_TRANSITION_MS = TONE_DURATIONS.micro ?? 110;
export const FLOATING_DOCK_RADIUS = 9999;
/** Search capsule geometry (Tone `min-h-[56px] p-1.5`, inner `h-11` 44pt, `w-11` 44 / `w-[220px]`, button 44 / 34pt). */
export const FLOATING_DOCK_SEARCH_MIN_HEIGHT = 56;
export const FLOATING_DOCK_SEARCH_PAD = 6;
export const FLOATING_DOCK_SEARCH_INNER_H = 44;
export const FLOATING_DOCK_SEARCH_CLOSED_W = 44;
export const FLOATING_DOCK_SEARCH_OPEN_W = 220;
export const FLOATING_DOCK_SEARCH_BTN_OPEN_W = 34;
export const FLOATING_DOCK_SEARCH_BTN_H = 44;
export const FLOATING_DOCK_SEARCH_FIELDS_MIN_W = 186;
export const FLOATING_DOCK_SEARCH_FIELDS_GAP = 4;
export const FLOATING_DOCK_SEARCH_FIELDS_PE = 2;
export const FLOATING_DOCK_SEARCH_ICON = 16;
export const FLOATING_DOCK_SEARCH_CLOSE_ICON = 13;
export const FLOATING_DOCK_SEARCH_CLOSE_BTN = 44;
export const FLOATING_DOCK_SEARCH_ZOOM_SAFE_FONT = 16;
export const FLOATING_DOCK_SEARCH_FIELDS_TRAVEL = -6;
/** Search field enter/exit motion: gentle spring 370ms (reduced 120ms, instant 0); exit micro 110ms (reduced 120ms, instant 0). */
export const FLOATING_DOCK_SEARCH_OPEN_MS = TONE_DURATIONS.springGentle ?? 370;
export const FLOATING_DOCK_SEARCH_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const FLOATING_DOCK_REDUCED_MS = 120;

/** Whether the viewport is at least 640pt wide (Tone `sm:`). */
export function resolveFloatingDockWide(windowWidth?: number): boolean {
  return typeof windowWidth === "number" && Number.isFinite(windowWidth) && windowWidth >= FLOATING_DOCK_WIDE_BREAKPOINT;
}

/** Landmark name: explicit non-empty `ariaLabel`, else 悬浮导航栏 / Floating navigation dock. */
export function resolveFloatingDockLabel(ariaLabel?: string | null, locale?: string | null): string {
  if (ariaLabel !== undefined && ariaLabel !== null && ariaLabel.length > 0) return ariaLabel;
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return isZh ? "悬浮导航栏" : "Floating navigation dock";
}

/** Search placeholder: explicit `searchPlaceholder` (even empty), else 搜索... / Search... . */
export function resolveFloatingDockSearchPlaceholder(locale?: string | null, placeholder?: string): string {
  if (placeholder !== undefined) return placeholder;
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return isZh ? "搜索..." : "Search...";
}

/** Close-search button label: 关闭搜索 / Close search. */
export function resolveFloatingDockCloseLabel(locale?: string | null): string {
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return isZh ? "关闭搜索" : "Close search";
}

/** Badge state: `true` → dot; positive finite number → count (`99+` past 99); otherwise none. */
export function resolveFloatingDockBadge(badge: number | boolean | undefined | null): FloatingDockBadgeState {
  if (badge === true) return { kind: "dot", text: "" };
  if (typeof badge === "number" && Number.isFinite(badge) && badge > 0) {
    const n = Math.floor(badge);
    if (n <= 0) return { kind: "none", text: "" };
    return { kind: "count", text: n > FLOATING_DOCK_BADGE_MAX ? `${FLOATING_DOCK_BADGE_MAX}+` : String(n) };
  }
  return { kind: "none", text: "" };
}

/** Search input font size: 16pt zoom-safe under 640pt, else the caption scale. */
export function resolveFloatingDockSearchFontSize(windowWidth: number, captionSize: number): number {
  return resolveFloatingDockWide(windowWidth) ? captionSize : FLOATING_DOCK_SEARCH_ZOOM_SAFE_FONT;
}

/** Resolved search enter/exit durations for a motion state. */
export function resolveFloatingDockSearchMotion(state: { reduced?: boolean; instant?: boolean } = {}): {
  reduced: boolean;
  instant: boolean;
  openMs: number;
  exitMs: number;
} {
  if (state.instant) return { reduced: true, instant: true, openMs: 0, exitMs: 0 };
  if (state.reduced) {
    return { reduced: true, instant: false, openMs: FLOATING_DOCK_REDUCED_MS, exitMs: FLOATING_DOCK_REDUCED_MS };
  }
  return { reduced: false, instant: false, openMs: FLOATING_DOCK_SEARCH_OPEN_MS, exitMs: FLOATING_DOCK_SEARCH_EXIT_MS };
}

/** Reactive floating dock look. */
export function floatingDockLook(options: FloatingDockLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const dark = () => toneFinishes().polarity === "dark";
  const locale = () => read(options.locale);
  const wide = () => resolveFloatingDockWide(read(options.windowWidth) ?? windowSize()?.width ?? 0);
  const showLabels = () => read(options.showLabels, true) !== false;
  const searchOpen = () => !!read(options.searchOpen, false);
  const rtl = () => {
    const base = (locale() ?? "").trim().toLowerCase().split(/[-_]/)[0] ?? "";
    return ["ar", "he", "fa", "ur", "yi", "dv", "ps", "sd", "ug", "ckb"].includes(base);
  };
  const openMs = () => resolveFloatingDockSearchMotion(state()).openMs;
  const exitMs = () => resolveFloatingDockSearchMotion(state()).exitMs;
  const pressScale = (): number | undefined => (state().reduced || state().instant ? undefined : FLOATING_DOCK_PRESS_SCALE);

  return {
    axis,
    get showLabels(): boolean {
      return showLabels();
    },
    get wide(): boolean {
      return wide();
    },
    get rtl(): boolean {
      return rtl();
    },
    get label(): string {
      return resolveFloatingDockLabel(read(options.ariaLabel), locale());
    },
    get searchPlaceholder(): string {
      return resolveFloatingDockSearchPlaceholder(locale(), read(options.searchPlaceholder));
    },
    get closeSearchLabel(): string {
      return resolveFloatingDockCloseLabel(locale());
    },
    get searchOpen(): boolean {
      return searchOpen();
    },
    get openMs(): number {
      return openMs();
    },
    get exitMs(): number {
      return exitMs();
    },
    /** Wrapper: relative at dock z (40), wrapping centred row, gap 6 / 8 from 640pt, shrink-wrapped content. */
    get wrapStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: toneNum("tone-z-dock"),
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        gap: wide() ? FLOATING_DOCK_WRAP_GAP_WIDE : FLOATING_DOCK_WRAP_GAP,
        width: "fit-content",
        maxWidth: "100%",
        ...(read(options.style) ?? {}),
      };
    },
    /** Navigation capsule: floating paper, 1pt border, popover shadow, pill corners, 6pt padding, 4pt gap, overflow visible. */
    get navStyle(): ViewStyle {
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        gap: FLOATING_DOCK_NAV_GAP,
        maxWidth: "100%",
        padding: FLOATING_DOCK_NAV_PAD,
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous",
        borderWidth: FLOATING_DOCK_BORDER_WIDTH,
        borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor("tone-bg-popover"),
        boxShadow: toneFinishes().elevation.shadowPopover,
        overflow: "visible",
        userSelect: "none",
        ...(read(options.navStyle) ?? {}),
      };
    },
    /** Tab list: relative z 10 row, 2pt gap, direction from locale. */
    get listStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: FLOATING_DOCK_LIST_GAP,
        direction: rtl() ? ("rtl" as const) : ("ltr" as const),
      };
    },
    /** Tab: 44pt-min row, 6pt gap & vertical padding, 12pt horizontal padding / 44pt min width (labels or ≥640pt) else 6pt / 38pt, pill corners; disabled 0.45. */
    itemStyle(item: FloatingDockItemState): ViewStyle {
      const comfortable = showLabels() || wide();
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: FLOATING_DOCK_ITEM_GAP,
        minHeight: FLOATING_DOCK_ITEM_MIN_HEIGHT,
        paddingVertical: FLOATING_DOCK_ITEM_PAD_Y,
        paddingHorizontal: comfortable ? FLOATING_DOCK_ITEM_PAD_X : FLOATING_DOCK_ITEM_PAD_X_COMPACT,
        minWidth: comfortable ? FLOATING_DOCK_ITEM_MIN_WIDTH : FLOATING_DOCK_ITEM_MIN_WIDTH_COMPACT,
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous",
        ...(item.disabled ? { opacity: FLOATING_DOCK_DISABLED_OPACITY } : {}),
        ...transitionStyle(axis, "background-color, color", { durationMs: FLOATING_DOCK_TRANSITION_MS, easing: "out" }),
      };
    },
    /** Hover pill fill for an enabled inactive tab (`tone-hover`). */
    itemHoverStyle(item: FloatingDockItemState): ViewStyle | undefined {
      if (item.disabled || item.active) return undefined;
      return {
        backgroundColor: toneColor("tone-bg-hover"),
        ...transitionStyle(axis, "background-color", { durationMs: FLOATING_DOCK_TRANSITION_MS, easing: "out" }),
      };
    },
    /** Active pill (Tabs indicator): solid paper absolute fill, 1pt border, shadowXs, pill corners, pointer transparent. */
    /** Whether the active capsule travels on the liquid droplet flight (full motion only). */
    get pillMotion(): boolean {
      return !state().reduced;
    },
    get pillStyle(): ViewStyle {
      const finishes = toneFinishes();
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous" as const,
        borderWidth: 1,
        borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor(dark() ? "tone-bg-elevated" : "tone-bg-surface"),
        boxShadow: finishes.elevation.shadowXs,
        overflow: "hidden",
        pointerEvents: "none",
        ...transitionStyle(axis, "background-color, border-color", { durationMs: FLOATING_DOCK_TRANSITION_MS, easing: "out" }),
      };
    },
    /** Icon slot: 16×16 relative anchor above the pill, non-shrinking, centred. */
    get iconSlotStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 20,
        flexShrink: 0,
        width: FLOATING_DOCK_ICON_SLOT,
        height: FLOATING_DOCK_ICON_SLOT,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Icon tint: ink when active, secondary otherwise. */
    iconTint(item: FloatingDockItemState): string {
      return toneColor(item.active ? "tone-ink" : "tone-ink-secondary");
    },
    /** Label: 13pt nowrap, 600 ink active / 500 secondary inactive, above the pill. */
    labelStyle(item: FloatingDockItemState): TextStyle {
      const size = m().text.sm ?? FLOATING_DOCK_LABEL_SIZE;
      return {
        position: "relative",
        zIndex: 20,
        fontSize: size,
        lineHeight: FLOATING_DOCK_LABEL_LINE_HEIGHT,
        fontWeight: item.active ? FLOATING_DOCK_LABEL_WEIGHT_ACTIVE : FLOATING_DOCK_LABEL_WEIGHT,
        color: toneColor(item.active ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Badge dot: 6pt accent circle at end −4 / top −2 of the icon slot. */
    get badgeDotStyle(): ViewStyle {
      return {
        position: "absolute",
        end: FLOATING_DOCK_BADGE_DOT_END,
        top: FLOATING_DOCK_BADGE_DOT_TOP,
        width: FLOATING_DOCK_BADGE_DOT_SIZE,
        height: FLOATING_DOCK_BADGE_DOT_SIZE,
        borderRadius: FLOATING_DOCK_BADGE_DOT_SIZE / 2,
        backgroundColor: toneColor("tone-accent"),
        pointerEvents: "none",
      };
    },
    /** Count pill: 18pt tall / 18pt-min wide accent-solid capsule at end −8 / top −6, 4pt horizontal padding. */
    get badgeCountStyle(): ViewStyle {
      return {
        position: "absolute",
        end: FLOATING_DOCK_BADGE_END,
        top: FLOATING_DOCK_BADGE_TOP,
        height: FLOATING_DOCK_BADGE_HEIGHT,
        minWidth: FLOATING_DOCK_BADGE_MIN_WIDTH,
        paddingHorizontal: FLOATING_DOCK_BADGE_PAD_X,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: FLOATING_DOCK_RADIUS,
        backgroundColor: toneColor("tone-accent-solid"),
        pointerEvents: "none",
      };
    },
    /** Count text: 12pt/600 on-accent, leading none, tabular. */
    get badgeTextStyle(): TextStyle {
      return {
        fontSize: FLOATING_DOCK_BADGE_FONT_SIZE,
        fontWeight: FLOATING_DOCK_BADGE_FONT_WEIGHT,
        lineHeight: FLOATING_DOCK_BADGE_FONT_SIZE,
        color: toneColor("tone-ink-on-accent"),
        fontVariant: "tabular-nums",
        textAlign: "center",
        numberOfLines: 1,
      } as TextStyle;
    },
    /** Tone tooltip bubble (for icon-only tabs): popover paper, 1pt tone-border, 6pt corners, 8×4pt padding, shadowMd. */
    get tooltipBubbleStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        boxShadow: toneFinishes().elevation.shadowMd,
      };
    },
    /** Tooltip label: 12pt popover-foreground. */
    get tooltipLabelStyle(): TextStyle {
      const size = m().text.xs ?? 12;
      return { fontSize: size, lineHeight: Math.round(size * (m().leadingBody ?? 1.4)), color: toneColor("popover-foreground") };
    },
    /** Search capsule: floating paper, pill corners, 6pt padding, min height 56pt, overflow visible. */
    get searchCapsuleStyle(): ViewStyle {
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        minHeight: FLOATING_DOCK_SEARCH_MIN_HEIGHT,
        maxWidth: "100%",
        overflow: "visible",
        borderWidth: FLOATING_DOCK_BORDER_WIDTH,
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous",
        borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor("tone-bg-popover"),
        boxShadow: toneFinishes().elevation.shadowPopover,
        padding: FLOATING_DOCK_SEARCH_PAD,
        ...(read(options.searchStyle) ?? {}),
      };
    },
    /** Search inner row: 44pt tall clipped pill, 44pt closed / 220pt open. */
    searchInnerStyle(openNow: boolean): ViewStyle {
      return {
        position: "relative",
        zIndex: 10,
        flexDirection: "row",
        alignItems: "center",
        height: FLOATING_DOCK_SEARCH_INNER_H,
        maxWidth: "100%",
        overflow: "hidden",
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous",
        width: openNow ? FLOATING_DOCK_SEARCH_OPEN_W : FLOATING_DOCK_SEARCH_CLOSED_W,
      };
    },
    /** Search button: 44pt tall, 44pt round closed / 34pt pill-shaped open, colour transition micro. */
    searchButtonStyle(openNow: boolean): ViewStyle {
      return {
        height: FLOATING_DOCK_SEARCH_BTN_H,
        width: openNow ? FLOATING_DOCK_SEARCH_BTN_OPEN_W : FLOATING_DOCK_SEARCH_BTN_H,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous",
        ...transitionStyle(axis, "background-color, color", { durationMs: FLOATING_DOCK_TRANSITION_MS, easing: "out" }),
      };
    },
    /** Search button hover fill (`tone-hover`). */
    get searchButtonHoverStyle(): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-hover"),
        ...transitionStyle(axis, "background-color", { durationMs: FLOATING_DOCK_TRANSITION_MS, easing: "out" }),
      };
    },
    /** Search/close button press scale 0.95 under full motion (Tone `tone-press-icon`). */
    get buttonActiveStyle(): ViewStyle | undefined {
      const s = pressScale();
      return s !== undefined ? { scale: s } : undefined;
    },
    /** Search glyph tint: ink closed, muted open. */
    searchIconTint(openNow: boolean): string {
      return toneColor(openNow ? "tone-ink-muted" : "tone-ink");
    },
    /** Fields row: grow, min width 186pt, 4pt gap, 2pt end padding, centred. */
    get fieldsStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: FLOATING_DOCK_SEARCH_FIELDS_MIN_W,
        maxWidth: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: FLOATING_DOCK_SEARCH_FIELDS_GAP,
        paddingEnd: FLOATING_DOCK_SEARCH_FIELDS_PE,
      };
    },
    /** Fields row enter/exit motion: fade + 6pt slide on the gentle spring; reduced opacity only; instant cuts. */
    fieldsMotionStyle(phase: FloatingDockSearchPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = state();
      const spec = resolveFloatingDockSearchMotion(st);
      if (spec.instant) {
        return {
          opacity: phase === "exiting" ? 0 : 1,
          transitionProperty: "opacity",
          transitionDuration: 0,
          transitionTimingFunction: "linear",
        };
      }
      const reduced = spec.reduced;
      const enterTiming = reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("gentle");
      if (phase === "exiting") {
        return {
          opacity: 0,
          ...(reduced ? {} : { transform: `translateX(${FLOATING_DOCK_SEARCH_FIELDS_TRAVEL}px)` }),
          transitionProperty: reduced ? "opacity" : "opacity, transform",
          transitionDuration: spec.exitMs,
          transitionTimingFunction: reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.exit!.css,
        };
      }
      if (phase === "entering") {
        return {
          opacity: 0,
          ...(reduced ? {} : { transform: `translateX(${FLOATING_DOCK_SEARCH_FIELDS_TRAVEL}px)` }),
          transitionProperty: reduced ? "opacity" : "opacity, transform",
          transitionDuration: spec.openMs,
          transitionTimingFunction: enterTiming,
        };
      }
      return {
        opacity: 1,
        ...(reduced ? {} : { transform: "translateX(0px)" }),
        transitionProperty: reduced ? "opacity" : "opacity, transform",
        transitionDuration: spec.openMs,
        transitionTimingFunction: enterTiming,
      };
    },
    /** Transparent search input: 16pt under 640pt / caption above, ink text, faint placeholder, accent caret. */
    inputStyle(windowWidth: number): InputStyle {
      const caption = m().text.caption ?? 14;
      const size = resolveFloatingDockSearchFontSize(windowWidth, caption);
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        height: FLOATING_DOCK_SEARCH_INNER_H,
        paddingHorizontal: 0,
        paddingVertical: 0,
        fontSize: size,
        lineHeight: Math.round(size * 1.35),
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
        backgroundColor: "transparent",
        borderWidth: 0,
      };
    },
    /** Focus halo for the inline search input (NSH addition). */
    get inputFocusStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Close button: 44pt round, colour transition micro. */
    closeButtonStyle(hovered: boolean): ViewStyle {
      return {
        height: FLOATING_DOCK_SEARCH_CLOSE_BTN,
        width: FLOATING_DOCK_SEARCH_CLOSE_BTN,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: FLOATING_DOCK_RADIUS,
        borderCurve: "continuous",
        ...(hovered ? { backgroundColor: toneColor("tone-bg-hover") } : {}),
        ...transitionStyle(axis, "background-color, color", { durationMs: FLOATING_DOCK_TRANSITION_MS, easing: "out" }),
      };
    },
    /** Close glyph tint: muted, ink on hover. */
    closeIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    /** Keyboard focus halo on buttons and tabs. */
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
  };
}
