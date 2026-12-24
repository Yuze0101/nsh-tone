/**
 * Tree select looks: Tone's hierarchical picker field and tree dropdown.
 *
 * The trigger follows Tone's opaque recessed field surface (sm 32 / md 36 /
 * lg 42pt minimums, 10pt radius, 1pt control edge, trough, accent open/focus
 * halo, danger invalid edge/halo, disabled fill/ink) with multi-select chips
 * (13pt/500, subtle fill, 1pt border, 6pt corners, 16pt/24pt remove button),
 * overflow badge, clear button and rotating chevron. The popup is Tone's
 * floating paper (16pt corners, 1pt border, popover shadow, 248pt minimum
 * width) with a search row (hairline desktop / field-well touch), a tree of
 * 10pt rounded rows indented 14pt per level on desktop and 18pt + 44pt rows
 * on touch, 20pt/40pt chevron slots, 16pt checkbox indicators with bevel,
 * neutral badges, selected/hover/focus/disabled states, and a multiple
 * selection footer with count and Clear.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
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

export type ToneTreeSelectSize = "sm" | "md" | "lg";

export interface TreeSelectLookOptions {
  size?: Live<ToneTreeSelectSize | undefined>;
  open?: Live<boolean | undefined>;
  invalid?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  multiple?: Live<boolean | undefined>;
  /** Extra style merged over the root wrapper. */
  style?: Live<ViewStyle | undefined>;
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function treeSelectLook(options: TreeSelectLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const size = () => (read(options.size, "md") ?? "md") as ToneTreeSelectSize;
  const open = () => !!read(options.open);
  const invalid = () => !!read(options.invalid);
  const disabled = () => !!read(options.disabled);
  const multiple = () => !!read(options.multiple);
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

  return {
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 6,
        minWidth: 0,
        ...read(options.style),
      } as ViewStyle;
    },
    get triggerStyle(): ViewStyle {
      const metrics = m();
      const off = disabled();
      const bad = invalid();
      const isOpen = open();
      const height = controlHeight();
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6,
        minHeight: height,
        ...(multiple() ? { paddingVertical: 4 } : { height }),
        paddingHorizontal: 12,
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
    get triggerContentStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: multiple() ? "wrap" : "nowrap",
        gap: 4,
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
        gap: 6,
        flexShrink: 0,
      };
    },
    get chipStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        maxWidth: "100%",
        minWidth: 0,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        ...transitionStyle(axis, "background-color, border-color"),
      } as ViewStyle;
    },
    get chipTextStyle(): TextStyle {
      const fontSize = m().text.sm;
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: round(fontSize * 1.4),
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    get chipRemoveStyle(): ViewStyle {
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
      };
    },
    get chipRemoveFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get chipRemoveDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get chipRemoveHitSlop(): number | undefined {
      return axis.pointer ? undefined : 4;
    },
    get overflowBadgeStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: m().radii.sm,
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    get overflowBadgeTextStyle(): TextStyle {
      return {
        fontSize: m().text.xs,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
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
    rowChevronStyle(isOpen: boolean): ViewStyle {
      return {
        width: 13,
        height: 13,
        alignItems: "center",
        justifyContent: "center",
        transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: 160 }),
      };
    },
    searchRowStyle(): ViewStyle {
      const metrics = m();
      if (axis.pointer) {
        return {
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 10,
          paddingVertical: 8,
          borderBottomWidth: 1,
          borderBottomColor: toneColor("tone-border-subtle"),
        };
      }
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-control-soft"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
      } as ViewStyle;
    },
    searchRowFocusWithinStyle(): ViewStyle {
      if (axis.pointer) {
        return { borderBottomColor: toneColor("tone-control-accent") };
      }
      return {
        borderColor: toneColor("tone-control-accent"),
        boxShadow: inputFocusRing(),
      };
    },
    searchInputStyle(): InputStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: 0,
        minWidth: 0,
        height: axis.pointer ? 20 : 22,
        paddingStart: 0,
        paddingEnd: 0,
        paddingTop: 0,
        paddingBottom: 0,
        borderWidth: 0,
        borderRadius: 0,
        backgroundColor: "transparent",
        fontSize: axis.pointer ? m().text.sm : 16,
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-control-accent"),
      } as InputStyle;
    },
    get searchClearStyle(): ViewStyle {
      return {
        width: 20,
        height: 20,
        minWidth: 20,
        minHeight: 20,
        paddingHorizontal: 0,
        paddingVertical: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get searchClearHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get searchClearFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get treeViewportStyle(): ViewStyle {
      return { padding: 4, minWidth: 0 };
    },
    treeScrollStyle(maxHeight: number): ViewStyle {
      return { maxHeight };
    },
    get treeListStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2 };
    },
    get emptyStyle(): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 24,
        width: "100%",
      };
    },
    get emptyTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    rowStyle(
      depth: number,
      selected: boolean,
      disabledRow: boolean,
      hovered: boolean,
      touch: boolean
    ): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingLeft: depth * (touch ? 18 : 14) + 6,
        paddingRight: 8,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        ...(touch ? { minHeight: 44 } : {}),
        backgroundColor: selected
          ? toneColor("tone-bg-selected")
          : hovered && !disabledRow
            ? toneColor("tone-bg-hover")
            : "transparent",
        opacity: disabledRow ? 0.45 : 1,
        ...transitionStyle(axis, "background-color, opacity"),
      } as ViewStyle;
    },
    get rowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    chevronSlotStyle(touch: boolean, hot: boolean): ViewStyle {
      const side = touch ? 40 : 20;
      return {
        width: side,
        height: side,
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.sm,
        backgroundColor: hot ? toneColor("tone-bg-active") : "transparent",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    leafSpacerStyle(touch: boolean): ViewStyle {
      const side = touch ? 40 : 20;
      return { width: side, height: side, flexShrink: 0 };
    },
    contentStyle(touch: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        paddingVertical: touch ? 8 : 6,
        ...(touch ? { minHeight: 44 } : {}),
      };
    },
    get contentMainStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    nodeLabelStyle(selected: boolean, hovered: boolean, touch: boolean): TextStyle {
      const fontSize = touch ? m().text.base : m().text.caption;
      return {
        fontSize,
        fontWeight: selected ? 500 : 400,
        color: toneColor(selected || hovered ? "tone-ink" : "tone-ink-secondary"),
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
    indicatorStyle(selected: boolean): ViewStyle {
      return {
        width: 16,
        height: 16,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        borderColor: toneColor(selected ? "tone-accent-solid" : "tone-border-control"),
        backgroundColor: toneColor(selected ? "tone-accent-solid" : "tone-bg-surface"),
        boxShadow: selected
          ? toneFinishes().elevation.bevelSolid
          : toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "background-color, border-color, box-shadow"),
      } as ViewStyle;
    },
    get rowTrailingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 };
    },
    get badgeStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: m().radii.sm,
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    get badgeTextStyle(): TextStyle {
      return {
        fontSize: m().text.xs,
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    get footerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
        paddingHorizontal: 10,
        paddingVertical: 6,
      };
    },
    get footerCountStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    get footerClearStyle(): ViewStyle {
      return {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color"),
      } as ViewStyle;
    },
    get footerClearHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get footerClearFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get footerClearTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
      };
    },
    popupStyle(width: number): ViewStyle {
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: m().radii.lg,
        borderCurve: "continuous",
        padding: 0,
        gap: 0,
        minWidth: 248,
        width: Math.max(248, width || 248),
        overflow: "hidden",
        boxShadow: toneFinishes().elevation.shadowPopover,
        transitionProperty: "opacity, transform",
        transitionDuration: 160,
        transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
      } as ViewStyle;
    },
    get popupBodyStyle(): ViewStyle {
      return {
        gap: 4,
        minWidth: 0,
      };
    },
  };
}
