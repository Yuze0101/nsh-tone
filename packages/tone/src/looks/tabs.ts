/**
 * Tabs and segmented-control looks: a recessed track with a raised selected
 * thumb (Tone segmented/tab strip), plus underline tabs.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, hitSlopFor, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export function tabsListStyle(): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: m.radii.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: toneColor("tone-border-subtle"),
    backgroundColor: toneColor("tone-bg-recessed"),
    alignSelf: "flex-start",
  };
}

/** Traveling thumb behind the selected tab (spread as `Tabs`' `indicatorStyle`). */
export function tabsIndicatorStyle(): ViewStyle {
  const axis = useLookAxis();
  const m = axis.metrics();
  return {
    borderRadius: m.radii.sm,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-surface"),
    boxShadow: toneFinishes().elevation.shadowXs,
  };
}

/** The track of underline tabs: a hairline under (or beside) the row. */
export function underlineTabsListStyle(orientation: "horizontal" | "vertical" = "horizontal"): ViewStyle {
  const vertical = orientation === "vertical";
  return {
    flexDirection: vertical ? "column" : "row",
    alignItems: vertical ? "flex-start" : "stretch",
    gap: 4,
    alignSelf: "flex-start",
    ...(vertical
      ? { borderRightWidth: 1, borderColor: toneColor("tone-border-subtle") }
      : { borderBottomWidth: 1, borderColor: toneColor("tone-border-subtle") }),
  };
}

export function underlineTabsIndicatorStyle(orientation: "horizontal" | "vertical" = "horizontal"): ViewStyle {
  return orientation === "vertical"
    ? { width: 2, borderRadius: 1, backgroundColor: toneColor("tone-ink"), right: 0 }
    : { height: 2, borderRadius: 1, backgroundColor: toneColor("tone-ink"), bottom: 0 };
}

export interface TabLookOptions {
  selected?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  /** Underline tabs: no selected pill fill (the underline marks the selection). */
  underline?: boolean;
}

/** One tab / segment (`nsh/base` `Tab` or a `Radio` inside `RadioGroup`). */
export function tabLook(options: TabLookOptions = {}) {
  const axis = useLookAxis();
  const selected = () => !!read(options.selected);
  const disabled = () => !!read(options.disabled);
  const height = () => (axis.pointer ? 26 : 34);
  return {
    get class(): string {
      return "group";
    },
    get style(): ViewStyle {
      const m = axis.metrics();
      return {
        height: height(),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingHorizontal: axis.pointer ? 10 : 12,
        borderRadius: m.radii.sm,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color, opacity"),
      };
    },
    get hoverStyle(): ViewStyle | undefined {
      if (disabled() || selected()) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get activeStyle(): ViewStyle | undefined {
      if (disabled()) return undefined;
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get selectedStyle(): ViewStyle | undefined {
      if (!selected() || options.underline) return undefined;
      return { backgroundColor: toneColor("tone-bg-surface") };
    },
    get focusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get disabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      return hitSlopFor(height(), axis);
    },
  };
}

export function tabLabelStyle(options: TabLookOptions = {}): TextStyle {
  const axis = useLookAxis();
  const selected = !!read(options.selected);
  return {
    fontSize: axis.metrics().text.sm,
    fontWeight: selected ? 600 : 400,
    color: toneColor(read(options.disabled) ? "tone-ink-disabled" : selected ? "tone-ink" : "tone-ink-muted"),
    numberOfLines: 1,
  };
}

/** Alias for a segmented control's track, segment and label. */
export const segmentedTrackStyle = tabsListStyle;
export const segmentLook = tabLook;
export const segmentLabelStyle = tabLabelStyle;
