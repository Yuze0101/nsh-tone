/**
 * Pagination look: Tone's pagination bar.
 *
 * Follows Tone's pagination: a wrapping row between a left info group
 * (total rows, page-size picker) and a right pager (optional compact counter,
 * First/Previous, numbered page pills with smart ellipses, Next/Last). Pager
 * controls are 32pt pills (`radii.pill` 9999; 44pt on touch), current page on
 * the selected token with 13pt/600 ink, others 13pt/500 ink-secondary; hover
 * `tone-bg-hover`, pressed `tone-bg-active`, disabled 45%, double-ring focus.
 * Solid-first: the active pill uses `tone-bg-selected` instead of Tone's
 * glass pill.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, TOUCH_TARGET, toneColor, transitionStyle, useLookAxis, type Live } from "./common";

export interface PaginationLookOptions {
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface PaginationPageLookOptions {
  current?: boolean;
}

export function paginationLook(options: PaginationLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const control = () => (axis.pointer ? m.controlHSm : TOUCH_TARGET);

  const arrowLook = () => ({
    get style(): ViewStyle {
      return {
        width: control(),
        height: control(),
        minWidth: control(),
        paddingHorizontal: 0,
        borderRadius: 9999,
        borderWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      };
    },
    get hoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get glyphStyle(): TextStyle {
      return {
        fontSize: 16,
        lineHeight: 16,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        textAlign: "center",
        numberOfLines: 1,
      };
    },
  });

  const pageLook = (item: PaginationPageLookOptions = {}) => {
    const current = () => !!item.current;
    return {
      get style(): ViewStyle {
        return {
          height: control(),
          minWidth: control(),
          paddingHorizontal: 10,
          borderRadius: 9999,
          borderWidth: 0,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: current() ? toneColor("tone-bg-selected") : "transparent",
          ...transitionStyle(axis, "background-color"),
        };
      },
      get hoverStyle(): ViewStyle | undefined {
        if (current()) return undefined;
        return { backgroundColor: toneColor("tone-bg-hover") };
      },
      get activeStyle(): ViewStyle {
        return { backgroundColor: toneColor("tone-bg-active") };
      },
      get focusVisibleStyle(): ViewStyle {
        return { boxShadow: focusRing() };
      },
      get disabledStyle(): ViewStyle {
        return { opacity: 0.45 };
      },
      get labelStyle(): TextStyle {
        return {
          fontSize: m.text.sm,
          fontWeight: current() ? 600 : 500,
          color: current() ? toneColor("tone-ink") : toneColor("tone-ink-secondary"),
          fontVariant: ["tabular-nums"],
          numberOfLines: 1,
          textAlign: "center",
        };
      },
    };
  };

  return {
    get navStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        opacity: read(options.disabled) ? 0.6 : 1,
        ...(read(options.style) ?? {}),
      };
    },
    get infoStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 10 };
    },
    get infoTextStyle(): TextStyle {
      return {
        fontSize: 13,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      };
    },
    get pageSizeRowStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    get pageSizeWrapStyle(): ViewStyle {
      return { minWidth: 80 };
    },
    get pagerStyle(): ViewStyle {
      return { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 4 };
    },
    get pagesStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 2, marginHorizontal: 2, paddingVertical: 2 };
    },
    get counterStyle(): TextStyle {
      return {
        fontSize: 13,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
        paddingHorizontal: 6,
      };
    },
    get ellipsisStyle(): ViewStyle {
      return { width: 28, height: control(), alignItems: "center", justifyContent: "center" };
    },
    get ellipsisTextStyle(): TextStyle {
      return {
        fontSize: 14,
        lineHeight: 14,
        color: toneColor("tone-ink-faint"),
        numberOfLines: 1,
      };
    },
    arrowLook,
    pageLook,
  };
}
