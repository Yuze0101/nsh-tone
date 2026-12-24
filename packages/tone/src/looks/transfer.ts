/**
 * Transfer looks: Tone's dual-pane transfer card (bucket B: panes of list
 * rows with checkbox indicators, search field wells and a middle action bar).
 *
 * The root is Tone's card surface (`tone-bg-card`, 1pt `tone-border`, 16pt
 * corners, `shadowCard`, 45% when disabled) switching between a vertical
 * stack and a two-column row when its measured width reaches 420pt (Tone's
 * `@[420px]:flex-row` container query). Panes use `tone-bg-surface` with a
 * header (14pt/500 title + 16pt checkbox indicator toggle + 12pt tabular
 * count), an optional search row (1pt `tone-border-subtle` rule around a
 * 32pt recessed field well with an accent focus ring) and a 6pt-padded list
 * (gap 2, 10pt rounded option rows, 16pt indicators, selected/hover/disabled
 * states, 44pt minimum on touch). The middle bar is `tone-bg-subtle` with
 * 1pt `tone-border` rules (top/bottom stacked, left/right side by side) and
 * two 32pt paper buttons (1pt `tone-border-strong`, `tone-bg-surface`,
 * `shadowXs`, hover, press, focus ring, disabled 45%) whose chevrons rotate
 * 90° when stacked.
 */
import type { InputStyle, TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  inputFocusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export interface TransferLookOptions {
  /** True when the root is at least 420pt wide (two-column row layout). */
  wide?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Extra style merged over the root card. */
  style?: Live<ViewStyle | undefined>;
}

export interface TransferOptionState {
  checked: boolean;
  itemDisabled: boolean;
  rootDisabled: boolean;
}

export function transferLook(options: TransferLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const wide = () => !!read(options.wide);
  const disabled = () => !!read(options.disabled);

  return {
    get rootStyle(): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: wide() ? "row" : "column",
        overflow: "hidden",
        borderRadius: metrics.radii.lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: toneFinishes().elevation.shadowCard,
        opacity: disabled() ? 0.45 : 1,
        ...read(options.style),
      } as ViewStyle;
    },
    get paneStyle(): ViewStyle {
      return {
        flexDirection: "column",
        minWidth: 0,
        backgroundColor: toneColor("tone-bg-surface"),
        ...(wide()
          ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 }
          : { width: "100%" }),
      } as ViewStyle;
    },
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    get headerToggleStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        minWidth: 0,
        flexShrink: 1,
        paddingHorizontal: 0,
        paddingVertical: 0,
        borderRadius: m().radii.sm,
        backgroundColor: "transparent",
      };
    },
    get headerToggleFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get headerToggleDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get headerTitleStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    get headerCountStyle(): TextStyle {
      return {
        fontSize: m().text.xs,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
        flexShrink: 0,
      };
    },
    get searchRowStyle(): ViewStyle {
      return {
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
      };
    },
    get searchFieldStyle(): ViewStyle {
      const metrics = m();
      return {
        height: metrics.controlHSm,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 10,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-control-soft"),
        backgroundColor: toneColor("tone-bg-input"),
        boxShadow: toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "border-color, box-shadow, background-color"),
      } as ViewStyle;
    },
    get searchFieldFocusWithinStyle(): ViewStyle {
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
    listViewportStyle(height: number): ViewStyle {
      return { height, minWidth: 0 };
    },
    listScrollStyle(height: number): ViewStyle {
      return { height };
    },
    get listContentStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 2,
        padding: 6,
      };
    },
    emptyStyle(height: number): ViewStyle {
      return {
        minHeight: Math.max(40, height - 12),
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 12,
      };
    },
    get emptyTextStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        color: toneColor("tone-ink-faint"),
        textAlign: "center",
      };
    },
    optionStyle(state: TransferOptionState): ViewStyle {
      const metrics = m();
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: metrics.radii.md,
        borderCurve: "continuous",
        ...(axis.pointer ? {} : { minHeight: 44 }),
        backgroundColor: state.checked ? toneColor("tone-bg-selected") : "transparent",
        opacity: state.itemDisabled && !state.rootDisabled ? 0.45 : 1,
        ...transitionStyle(axis, "background-color, opacity"),
      } as ViewStyle;
    },
    optionHoverStyle(state: TransferOptionState): ViewStyle | undefined {
      if (state.checked || state.itemDisabled || state.rootDisabled) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get optionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get optionBodyStyle(): ViewStyle {
      return {
        flexDirection: "column",
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get optionLabelStyle(): TextStyle {
      return {
        fontSize: m().text.caption,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
      };
    },
    get optionDescriptionStyle(): TextStyle {
      return {
        fontSize: m().text.xs,
        color: toneColor("tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    indicatorStyle(checked: boolean): ViewStyle {
      return {
        width: 16,
        height: 16,
        borderRadius: m().radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        borderColor: toneColor(checked ? "tone-accent-solid" : "tone-border-control"),
        backgroundColor: toneColor(checked ? "tone-accent-solid" : "tone-bg-surface"),
        boxShadow: checked
          ? toneFinishes().elevation.bevelSolid
          : toneFinishes().elevation.inputTrough,
        ...transitionStyle(axis, "background-color, border-color, box-shadow"),
      } as ViewStyle;
    },
    get indicatorDashStyle(): ViewStyle {
      return {
        width: 8,
        height: 2,
        borderRadius: 1,
        backgroundColor: toneColor("tone-ink-on-accent"),
      };
    },
    get actionBarStyle(): ViewStyle {
      const row = wide();
      return {
        flexShrink: 0,
        flexDirection: row ? "column" : "row",
        alignItems: "center",
        justifyContent: "center",
        gap: row ? 6 : 12,
        paddingHorizontal: 10,
        paddingVertical: 8,
        backgroundColor: toneColor("tone-bg-subtle"),
        ...(row
          ? {
              borderLeftWidth: 1,
              borderLeftColor: toneColor("tone-border"),
              borderRightWidth: 1,
              borderRightColor: toneColor("tone-border"),
            }
          : {
              borderTopWidth: 1,
              borderTopColor: toneColor("tone-border"),
              borderBottomWidth: 1,
              borderBottomColor: toneColor("tone-border"),
            }),
      } as ViewStyle;
    },
    get actionButtonStyle(): ViewStyle {
      return {
        width: 32,
        height: 32,
        minWidth: 32,
        minHeight: 32,
        paddingHorizontal: 0,
        paddingVertical: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m().radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: toneFinishes().elevation.shadowXs,
        ...transitionStyle(axis, "background-color, border-color, transform, opacity"),
      } as ViewStyle;
    },
    get actionHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get actionActiveStyle(): ViewStyle {
      return { scale: 0.97 };
    },
    get actionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get actionDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    actionIconStyle(direction: "forward" | "back"): ViewStyle {
      const deg = wide()
        ? direction === "back"
          ? 180
          : 0
        : direction === "back"
          ? 270
          : 90;
      return {
        width: 15,
        height: 15,
        alignItems: "center",
        justifyContent: "center",
        transform: `rotate(${deg}deg)`,
        ...transitionStyle(axis, "transform", { durationMs: 160 }),
      };
    },
  };
}
