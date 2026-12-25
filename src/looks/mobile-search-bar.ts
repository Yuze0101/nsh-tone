/**
 * Mobile search bar look: Tone's native-grade mobile search bar (pill field,
 * 16px zoom-safe input, clear button, trailing Cancel, discovery/suggestion
 * panel).
 *
 * Field: 40pt pill (9999 radius, 1pt transparent edge, 12pt horizontal
 * padding, `tone-bg-subtle` fill) that turns `tone-bg-surface` with a
 * `tone-control-accent` edge and 3pt input focus halo while focused; 15pt
 * faint search glyph (8pt end margin); 16px input under 640pt and caption
 * 14pt above; 20pt circular clear button (`tone-bg-active`, muted `x` turning
 * ink on hover, 12pt hit slop on touch). Cancel is a 36pt (44pt on touch)
 * 10pt-rounded text button (`tone-text-secondary`, ink on hover) with an 8pt
 * gap after the field.
 *
 * Panel: absolutely positioned 10pt below the field, 22pt continuous corners,
 * 1pt `tone-border`, `tone-bg-surface`, `shadowCard`, clipped, with a 240pt
 * max-height scroll and 14pt padding/gap. Suggestions are 44pt rows (10pt
 * gap, search glyph 13pt faint, 14pt caption text, `tone-bg-selected` while
 * active, 1pt `tone-border-subtle` dividers). Discovery sections have a
 * space-between header (13pt/500 muted title with 12pt clock or trending
 * glyph, optional 24pt clear-recent trash button), then wrapping gap-6 pills
 * (32pt high / 44pt touch, pill corners, 1pt border, `tone-bg-subtle` fill,
 * 13pt secondary text turning ink on hover, border-hover/hover fill).
 */
import { windowSize, type InputStyle, type TextStyle, type ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { toneInputFocusShadow } from "../finishes";

export type MobileSearchCancelMode = "focus" | "always" | "never";
export type MobileSearchPanelMode = "discovery" | "suggestions" | "none";

/** Zoom-safe font size of the search input under the 640pt `sm` breakpoint. */
export const MOBILE_SEARCH_ZOOM_SAFE_FONT_SIZE = 16;

/** Input font size: 16px (zoom-safe) under 640pt, otherwise the caption size (14pt). */
export function resolveMobileSearchInputFontSize(
  windowWidth: number,
  captionSize: number,
): number {
  return windowWidth < 640 ? MOBILE_SEARCH_ZOOM_SAFE_FONT_SIZE : captionSize;
}

/** Whether a locale tag is Chinese (`zh`, `zh-CN`, `zh-TW`, …). */
export function isChineseLocale(locale?: string): boolean {
  return String(locale ?? "").trim().toLowerCase().startsWith("zh");
}

/** Localized default placeholder: "Search…" / "搜索商品、内容或服务…". */
export function resolveMobileSearchPlaceholder(locale?: string, placeholder?: string): string {
  if (placeholder !== undefined) return placeholder;
  return isChineseLocale(locale) ? "搜索商品、内容或服务…" : "Search…";
}

/** Localized default cancel label: "Cancel" / "取消". */
export function resolveMobileSearchCancelLabel(locale?: string, cancelLabel?: string): string {
  if (cancelLabel !== undefined) return cancelLabel;
  return isChineseLocale(locale) ? "取消" : "Cancel";
}

/** Whether the trailing Cancel button is shown for the mode and current state. */
export function shouldShowMobileSearchCancel(
  mode: MobileSearchCancelMode | undefined,
  focused: boolean,
  hasQuery: boolean,
): boolean {
  const resolved = mode ?? "focus";
  return resolved === "always" || (resolved === "focus" && (focused || hasQuery));
}

/**
 * Which panel would show for the query: suggestion rows while typing (when
 * suggestions exist), recent/trending discovery while empty (when either list
 * exists), or none.
 */
export function resolveMobileSearchPanelMode(
  query: string,
  recentCount: number,
  hotCount: number,
  suggestionsCount: number,
): MobileSearchPanelMode {
  if (query.trim().length === 0) {
    return recentCount > 0 || hotCount > 0 ? "discovery" : "none";
  }
  return suggestionsCount > 0 ? "suggestions" : "none";
}

/** Next active suggestion index when moving Down (+1) or Up (-1), wrapping from -1. */
export function nextMobileSearchSuggestionIndex(
  current: number,
  length: number,
  delta: 1 | -1,
): number {
  if (length <= 0) return -1;
  if (delta > 0) return current < 0 ? 0 : (current + 1) % length;
  return current <= 0 ? length - 1 : current - 1;
}

export interface MobileSearchBarLookOptions {
  focused?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  hasQuery?: Live<boolean | undefined>;
  /** Extra root style. */
  style?: Live<ViewStyle | undefined>;
}

export function mobileSearchBarLook(options: MobileSearchBarLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const focused = () => !!read(options.focused);
  const disabled = () => !!read(options.disabled);
  const hasQuery = () => !!read(options.hasQuery);
  const micro = TONE_DURATIONS.micro ?? 110;
  const round = (n: number) => Math.round(n * 100) / 100;

  return {
    get rootStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        flexDirection: "column",
        ...(read(options.style) ?? {}),
      } as ViewStyle;
    },
    get rowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        width: "100%",
        minWidth: 0,
      };
    },
    get fieldStyle(): ViewStyle {
      const isFocused = focused();
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        height: 40,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        borderRadius: 9999,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: isFocused ? toneColor("tone-control-accent") : "transparent",
        backgroundColor: toneColor(isFocused ? "tone-bg-surface" : "tone-bg-subtle"),
        boxShadow: isFocused ? toneInputFocusShadow() : undefined,
        opacity: disabled() ? 0.45 : 1,
        ...transitionStyle(axis, "border-color, background-color, box-shadow", {
          durationMs: micro,
        }),
      } as ViewStyle;
    },
    get searchIconWrapStyle(): ViewStyle {
      return {
        marginEnd: 8,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
      };
    },
    get inputStyle(): InputStyle {
      const fontSize = resolveMobileSearchInputFontSize(windowSize().width, m().text.caption);
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        height: 24,
        paddingStart: 0,
        paddingEnd: 0,
        paddingTop: 0,
        paddingBottom: 0,
        borderWidth: 0,
        borderRadius: 0,
        backgroundColor: "transparent",
        fontSize,
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
      } as InputStyle;
    },
    get clearButtonStyle(): ViewStyle {
      return {
        width: 20,
        height: 20,
        minWidth: 20,
        minHeight: 20,
        marginStart: 4,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9999,
        backgroundColor: toneColor("tone-bg-active"),
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get clearHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get clearFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get clearHitSlop(): number | undefined {
      return axis.pointer ? undefined : 12;
    },
    cancelStyle(): ViewStyle {
      const touch = !axis.pointer;
      return {
        height: touch ? 44 : 36,
        minHeight: touch ? 44 : 36,
        paddingHorizontal: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        backgroundColor: "transparent",
      } as ViewStyle;
    },
    get cancelFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    cancelTextStyle(hovered: boolean): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.5),
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
    get panelStyle(): ViewStyle {
      const metrics = m();
      return {
        position: "absolute",
        top: 50,
        left: 0,
        right: 0,
        zIndex: 10,
        backgroundColor: toneColor("tone-bg-surface"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: metrics.radii.xl,
        borderCurve: "continuous",
        overflow: "hidden",
        boxShadow: toneFinishes().elevation.shadowCard,
      } as ViewStyle;
    },
    /** Scroll viewport; keeps the bordered panel at `maxHeight` in total. */
    panelScrollStyle(maxHeight = 240): ViewStyle {
      return { maxHeight: Math.max(0, maxHeight - 2), width: "100%" };
    },
    get panelContentStyle(): ViewStyle {
      return { flexDirection: "column", gap: 14, padding: 14 };
    },
    get suggestionsListStyle(): ViewStyle {
      return { flexDirection: "column", width: "100%" };
    },
    suggestionWrapStyle(index: number): ViewStyle {
      return {
        width: "100%",
        ...(index > 0
          ? { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") }
          : {}),
      } as ViewStyle;
    },
    suggestionStyle(active: boolean): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 4,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        backgroundColor: active ? toneColor("tone-bg-selected") : "transparent",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get suggestionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get suggestionIconWrapStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center" };
    },
    get suggestionTextStyle(): TextStyle {
      const fontSize = m().text.caption;
      return {
        fontSize,
        fontWeight: 400,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    get sectionStyle(): ViewStyle {
      return { flexDirection: "column", gap: 8, width: "100%" };
    },
    get sectionHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        width: "100%",
      };
    },
    get sectionTitleRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0 };
    },
    get sectionTitleStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.5),
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    get clearRecentStyle(): ViewStyle {
      return {
        width: 24,
        height: 24,
        minWidth: 24,
        minHeight: 24,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get clearRecentHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get clearRecentFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get clearRecentHitSlop(): number | undefined {
      return axis.pointer ? undefined : 10;
    },
    get chipsWrapStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        width: "100%",
      };
    },
    chipStyle(): ViewStyle {
      const touch = !axis.pointer;
      return {
        minHeight: touch ? 44 : 32,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...transitionStyle(axis, "background-color, border-color"),
      } as ViewStyle;
    },
    get chipHoverStyle(): ViewStyle {
      return {
        borderColor: toneColor("tone-border-hover"),
        backgroundColor: toneColor("tone-bg-hover"),
      };
    },
    get chipFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    chipTextStyle(hovered: boolean): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 400,
        lineHeight: round(fontSize * 1.5),
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
  };
}
