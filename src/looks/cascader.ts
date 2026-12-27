/**
 * Cascader look: `ToneCascader` (catalog "Cascader" 级联选择器, registry item
 * `form`, source module `form`, pattern composed from `nsh/base` `Popover` /
 * `ToneSheet` / `nsh` `View`, `Text`, `Scroll`).
 *
 * Tone's Finder multi-column hairline cascading selector. The trigger is the
 * opaque recessed field surface (sm 32 / md 36 / lg 42pt heights, 10pt radius,
 * 1pt control edge, trough, accent open/focus halo, danger invalid edge/halo,
 * disabled fill/ink) with a truncate value or faint placeholder, an inline
 * 16pt/24pt clear button and a 14pt chevron rotating 180° on open. On pointer
 * desktops the floating paper popup (16pt corners, 1pt `tone-border`,
 * popover shadow, `calc(100vw - 16px)` max width, horizontal scroll) holds a
 * row of hairline-separated columns divided by 1pt `tone-border-subtle`; each
 * `role="listbox"` column is at least 164pt wide, 240pt tall max, 4pt padded,
 * with 2pt row gaps and 14pt caption rows (10pt/6pt padding, 10pt corners):
 * active = selected fill + medium ink, idle = secondary ink with hover fill,
 * disabled = 45% opacity, trailing 13pt faint chevron-right for branches or
 * ink check for the committed leaf. On narrow windows (below 768pt, or
 * `forceMobileSheet`) a bottom `ToneSheet` holds a breadcrumb row (44pt back
 * button, 44pt All and crumb buttons separated by 11pt faint chevron-right)
 * over a 44pt-row listbox (15pt base rows, selected fill semibold ink,
 * highlighted hover fill, 15pt trailing chevron/check, 46% window height
 * max). Inline error row (12pt `tone-danger-ink`), description and label
 * use the shared field framing.
 *
 * Pure helpers: `resolveCascaderPathOptions`, `buildCascaderColumns`,
 * `resolveCascaderLabels`, `shouldUseCascaderSheet`,
 * `resolveCascaderMobileLevel` and `cascaderOptionKeyTarget`.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  dangerFocusRing,
  focusRing,
  inputFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { isChineseLocale } from "./mobile-search-bar";

export type ToneCascaderSize = "sm" | "md" | "lg";
export type ToneCascaderExpandTrigger = "click" | "hover";

/** Minimal shape of a cascader option for the pure path helpers. */
export interface CascaderOptionShape {
  value: string;
  label?: string;
  disabled?: boolean;
  children?: ReadonlyArray<CascaderOptionShape>;
}

export interface CascaderLookOptions {
  size?: Live<ToneCascaderSize | undefined>;
  open?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style merged over the root wrapper. */
  style?: Live<ViewStyle | undefined>;
}

/** Window width below which the mobile sheet is used (Tone `isMobile`). */
export const CASCADER_MOBILE_BREAKPOINT = 768;
/** Minimum desktop column width (`min-w-[164px]`). */
export const CASCADER_COLUMN_MIN_WIDTH = 164;
/** Desktop column max height (`max-h-60`). */
export const CASCADER_COLUMN_MAX_HEIGHT = 240;
/** Desktop row trailing chevron size (`size-3` 13pt tone icon). */
export const CASCADER_DESKTOP_ICON_SIZE = 13;
/** Mobile row trailing chevron / check size (15pt). */
export const CASCADER_MOBILE_ICON_SIZE = 15;
/** Mobile listbox max height fraction of the window (`max-h-[46vh]`). */
export const CASCADER_SHEET_MAX_HEIGHT_FRACTION = 0.46;

/** Copy resolved per locale. */
export interface ToneCascaderLabels {
  placeholder: string;
  empty: string;
  clear: string;
  back: string;
  all: string;
  level: (n: number) => string;
}

/** Locale-resolved copy for the cascader (`zh*` → Chinese, else English). */
export function resolveCascaderLabels(locale?: string | null): ToneCascaderLabels {
  if (isChineseLocale(locale ?? "en")) {
    return {
      placeholder: "请选择级联项...",
      empty: "暂无选项",
      clear: "清除选择",
      back: "返回上一级",
      all: "全部",
      level: (n) => `第 ${n} 级选项`,
    };
  }
  return {
    placeholder: "Select...",
    empty: "No options",
    clear: "Clear selection",
    back: "Back",
    all: "All",
    level: (n) => `Level ${n} options`,
  };
}

/** Whether the bottom sheet is used: `forceMobileSheet`, or window width below 768pt while `mobileSheet` is on. */
export function shouldUseCascaderSheet(options: {
  forceMobileSheet?: boolean | null;
  mobileSheet?: boolean | null;
  windowWidth?: number | null;
}): boolean {
  if (options.forceMobileSheet) return true;
  if (options.mobileSheet === false) return false;
  const w = options.windowWidth;
  return typeof w === "number" && Number.isFinite(w) && w < CASCADER_MOBILE_BREAKPOINT;
}

/**
 * Walks `path` from the root options and returns the matched option objects
 * in order; stops at the first missing segment.
 */
export function resolveCascaderPathOptions<T extends { value: string; children?: ReadonlyArray<T> }>(
  options: ReadonlyArray<T>,
  path: ReadonlyArray<string>
): T[] {
  const result: T[] = [];
  let level: ReadonlyArray<T> | undefined = options;
  for (const seg of path) {
    if (!level) break;
    const found: T | undefined = level.find((o) => o.value === seg);
    if (!found) break;
    result.push(found);
    level = found.children;
  }
  return result;
}

/**
 * Columns shown for an active path: the root options, then the children of
 * each active segment while that segment has children.
 */
export function buildCascaderColumns<T extends { value: string; children?: ReadonlyArray<T> }>(
  options: ReadonlyArray<T>,
  activePath: ReadonlyArray<string>
): Array<ReadonlyArray<T>> {
  const columns: Array<ReadonlyArray<T>> = [options];
  let current: ReadonlyArray<T> = options;
  for (const val of activePath) {
    const found: T | undefined = current.find((o) => o.value === val);
    if (!found || !found.children || found.children.length === 0) break;
    columns.push(found.children);
    current = found.children;
  }
  return columns;
}

/** The position of a path value in a column, or -1. */
export function cascaderOptionIndex(
  options: ReadonlyArray<{ value: string }>,
  value: string | undefined
): number {
  if (value === undefined) return -1;
  return options.findIndex((o) => o.value === value);
}

/** First non-disabled option value in a column, or `undefined`. */
export function firstEnabledCascaderValue(
  options: ReadonlyArray<{ value: string; disabled?: boolean }>
): string | undefined {
  return options.find((o) => !o.disabled)?.value;
}

/**
 * Desktop keyboard target for `ArrowDown` / `ArrowUp` / `Home` / `End` over
 * a column, skipping disabled options and wrapping around the ends. Returns
 * `undefined` when the column has no enabled option or the delta is unknown.
 */
export function resolveCascaderColumnTarget(
  options: ReadonlyArray<{ value: string; disabled?: boolean }>,
  currentValue: string | undefined,
  key: "ArrowDown" | "ArrowUp" | "Home" | "End"
): string | undefined {
  const enabled = options.filter((o) => !o.disabled);
  if (enabled.length === 0) return undefined;
  if (key === "Home") return enabled[0]!.value;
  if (key === "End") return enabled[enabled.length - 1]!.value;
  const at = enabled.findIndex((o) => o.value === currentValue);
  const delta = key === "ArrowDown" ? 1 : -1;
  const next = at < 0 ? (delta > 0 ? 0 : enabled.length - 1) : (at + delta + enabled.length) % enabled.length;
  return enabled[next]!.value;
}

/**
 * Roving tab stop for a desktop column: the focused cell when it still
 * exists and is enabled, else the active option, else the first enabled one.
 */
export function resolveCascaderColumnTabStop(
  options: ReadonlyArray<{ value: string; disabled?: boolean }>,
  focusedValue: string | undefined,
  activeValue: string | undefined
): string | undefined {
  if (
    focusedValue !== undefined &&
    options.some((o) => o.value === focusedValue && !o.disabled)
  ) {
    return focusedValue;
  }
  if (
    activeValue !== undefined &&
    options.some((o) => o.value === activeValue && !o.disabled)
  ) {
    return activeValue;
  }
  return firstEnabledCascaderValue(options);
}

/**
 * Mobile drill-down state derived from the active path:
 * - `depth` is the level of the options currently listed (0 = root),
 * - `options` is that level's option list,
 * - `crumbs` are the trail options above the current level (the breadcrumb
 *   buttons after `All`).
 * When the active path ends on a leaf the parent level is shown so its
 * siblings remain reachable, matching Tone's mobile trail logic.
 */
export function resolveCascaderMobileLevel<T extends {
  value: string;
  children?: ReadonlyArray<T>;
}>(options: ReadonlyArray<T>, activePath: ReadonlyArray<string>): {
  depth: number;
  options: ReadonlyArray<T>;
  crumbs: T[];
  trail: T[];
} {
  const trail: T[] = [];
  let level: ReadonlyArray<T> | undefined = options;
  for (const seg of activePath) {
    if (!level) break;
    const found: T | undefined = level.find((o) => o.value === seg);
    if (!found) break;
    trail.push(found);
    level = found.children;
  }
  const last = trail[trail.length - 1];
  if (!last) {
    return { depth: 0, options, crumbs: [], trail };
  }
  const lastHasKids = Boolean(last.children && last.children.length > 0);
  if (lastHasKids) {
    return {
      depth: trail.length,
      options: last.children!,
      crumbs: trail.slice(0, trail.length),
      trail,
    };
  }
  const depth = Math.max(0, trail.length - 1);
  const parent = trail[trail.length - 2];
  return {
    depth,
    options: parent?.children ?? options,
    crumbs: trail.slice(0, depth),
    trail,
  };
}

export function cascaderLook(options: CascaderLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = () => (read(options.size, "md") ?? "md") as ToneCascaderSize;
  const open = () => !!read(options.open);
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const controlHeight = () => {
    const metrics = m();
    switch (size()) {
      case "sm":
        return metrics.controlHSm;
      case "lg":
        return metrics.controlHLg;
      default:
        return metrics.controlHMd;
    }
  };
  const triggerFont = () => {
    const metrics = m();
    switch (size()) {
      case "sm":
        return metrics.text.sm;
      case "lg":
        return metrics.text.base;
      default:
        return metrics.text.caption;
    }
  };
  const triggerPadX = () => (size() === "sm" ? 12 : 14);

  return {
    axis,
    /** Root wrapper: column with a 6pt gap, never shrinking below 0. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 6,
        minWidth: 0,
        ...read(options.style),
      } as ViewStyle;
    },
    get triggerHeight(): number {
      return controlHeight();
    },
    /** Trigger field surface (same recessed surface as TreeSelect). */
    get triggerStyle(): ViewStyle {
      const metrics = m();
      const off = disabled();
      const bad = invalid();
      const isOpen = open();
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        minHeight: controlHeight(),
        height: controlHeight(),
        paddingHorizontal: triggerPadX(),
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(
          off
            ? "tone-border"
            : bad
              ? "tone-danger"
              : isOpen
                ? "tone-control-accent"
                : "tone-border-control-soft"
        ),
        backgroundColor: toneColor(off ? "tone-bg-disabled" : "tone-bg-input"),
        boxShadow: bad
          ? dangerFocusRing()
          : isOpen
            ? inputFocusRing()
            : toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
      } as ViewStyle;
    },
    get triggerHoverStyle(): ViewStyle | undefined {
      if (disabled() || open() || invalid()) return undefined;
      return { borderColor: toneColor("tone-border-hover") };
    },
    get triggerFocusStyle(): ViewStyle {
      return {
        borderColor: toneColor(invalid() ? "tone-danger" : "tone-control-accent"),
        boxShadow: invalid() ? dangerFocusRing() : inputFocusRing(),
      };
    },
    /** Trigger text area: truncate value/placeholder. */
    get triggerValueStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    valueTextStyle(placeholder: boolean): TextStyle {
      return {
        fontSize: triggerFont(),
        color: toneColor(
          disabled() ? "tone-ink-disabled" : placeholder ? "tone-ink-faint" : "tone-ink"
        ),
        numberOfLines: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get trailingStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
      };
    },
    get clearButtonStyle(): ViewStyle {
      const side = axis.pointer ? 16 : 24;
      return {
        width: side,
        height: side,
        minWidth: side,
        minHeight: side,
        paddingHorizontal: 0,
        paddingVertical: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color, color"),
      } as ViewStyle;
    },
    get clearHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get clearFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get clearHitSlop(): number | undefined {
      return axis.pointer ? undefined : 6;
    },
    triggerChevronStyle(isOpen: boolean): ViewStyle {
      return {
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: 160 }),
      };
    },
    /** Desktop popup shell: floating paper with 16pt corners and max viewport width. */
    popupStyle(maxWidth: number): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        padding: 0,
        gap: 0,
        maxWidth: Math.max(160, maxWidth),
        overflow: "hidden",
        boxShadow: toneFinishes().elevation.shadowPopover,
        transitionProperty: "opacity, transform",
        transitionDuration: 160,
        transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
      } as ViewStyle;
    },
    get popupBodyStyle(): ViewStyle {
      return { minWidth: 0 };
    },
    /** Horizontal scroll viewport around the column row, capped at the popup width. */
    columnsScrollStyle(maxWidth: number): ViewStyle {
      return {
        maxWidth: Math.max(160, maxWidth),
        flexShrink: 1,
        minWidth: 0,
      } as ViewStyle;
    },
    /** Horizontal row of hairline-separated columns. */
    get columnsRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "stretch",
      };
    },
    /** Column: 164pt min width, 240pt max height, 4pt padding, 1pt subtle start rule after the first. */
    columnStyle(first: boolean): ViewStyle {
      return {
        minWidth: CASCADER_COLUMN_MIN_WIDTH,
        maxHeight: CASCADER_COLUMN_MAX_HEIGHT,
        flexShrink: 0,
        padding: 4,
        ...(first
          ? {}
          : { borderStartWidth: 1, borderStartColor: toneColor("tone-border-subtle") }),
      } as ViewStyle;
    },
    /** Scroll content of a column: 2pt gaps between rows. */
    get columnContentStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2 };
    },
    /** Desktop option row (14pt caption, 10pt/6pt padding, 10pt corners). */
    optionStyle(active: boolean, disabledRow: boolean, hovered: boolean): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        backgroundColor: active
          ? toneColor("tone-bg-selected")
          : hovered && !disabledRow
            ? toneColor("tone-bg-hover")
            : "transparent",
        opacity: disabledRow ? 0.45 : 1,
        ...transitionStyle(axis, "background-color, opacity"),
      } as ViewStyle;
    },
    get optionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    optionMainStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    optionLabelStyle(active: boolean, hovered: boolean, disabledRow: boolean): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: active ? 500 : 400,
        color: toneColor(
          disabledRow
            ? "tone-ink-secondary"
            : active || hovered
              ? "tone-ink"
              : "tone-ink-secondary"
        ),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    get iconWrapStyle(): ViewStyle {
      return {
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.75,
      };
    },
    get optionTrailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", flexShrink: 0 };
    },
    get emptyStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
        paddingVertical: 20,
      };
    },
    get emptyTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    /** Sheet body: 10pt gap column. */
    get sheetBodyStyle(): ViewStyle {
      return { flexDirection: "column", gap: 10, minWidth: 0 };
    },
    /** Mobile breadcrumb row: 44pt targets, 1pt subtle bottom rule. */
    get breadcrumbRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        paddingBottom: 8,
      };
    },
    get breadcrumbScrollStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get breadcrumbContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 0,
      };
    },
    get backButtonStyle(): ViewStyle {
      return {
        width: 44,
        height: 44,
        minWidth: 44,
        minHeight: 44,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-control"),
        backgroundColor: toneColor("tone-bg-surface"),
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get backButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get backButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    crumbButtonStyle(active: boolean): ViewStyle {
      return {
        minHeight: 44,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get crumbButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get crumbButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    crumbTextStyle(active: boolean): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor(active ? "tone-ink" : "tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    get crumbSepStyle(): ViewStyle {
      return {
        width: 11,
        height: 11,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      };
    },
    /** Mobile listbox: 46% window height max, 10pt corners, 2pt row gaps. */
    sheetListboxStyle(maxHeight: number): ViewStyle {
      return {
        maxHeight: Math.max(220, maxHeight),
        flexDirection: "column",
        gap: 2,
        borderRadius: m().radii.md,
        borderCurve: "continuous",
      } as ViewStyle;
    },
    /** Mobile option row: 44pt min height, 12pt/8pt padding, 15pt base text. */
    sheetOptionStyle(selected: boolean, highlighted: boolean, disabledRow: boolean): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        backgroundColor: selected
          ? toneColor("tone-bg-selected")
          : highlighted && !disabledRow
            ? toneColor("tone-bg-hover")
            : "transparent",
        opacity: disabledRow ? 0.45 : 1,
        ...transitionStyle(axis, "background-color, opacity"),
      } as ViewStyle;
    },
    get sheetOptionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    sheetOptionMainStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    sheetOptionLabelStyle(selected: boolean, highlighted: boolean): TextStyle {
      return {
        fontSize: m().text.base,
        fontWeight: selected ? 600 : 400,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    get sheetEmptyStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 24,
      };
    },
    /** Inline error row (12pt danger ink, 6pt gap). */
    get errorRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
  };
}
