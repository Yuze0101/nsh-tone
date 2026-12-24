/**
 * Data table look: Tone's `ToneDataTable` on NSH `nsh/base` `DataTable`.
 *
 * The desktop table is NSH's virtualized `DataTable`: Tone supplies the paper
 * card surface (`tone-bg-card`, 1px `tone-border`, 16pt continuous corners,
 * `shadowCard`), the subtle header band with a 1pt `tone-border` rule, 13pt/500
 * `tone-ink-secondary` titles with 12pt horizontal padding, 14pt tabular
 * `tone-ink-secondary` cells, subtle row dividers, `tone-bg-hover` rows and
 * `tone-bg-selected` selected rows, plus density-driven fixed row and header
 * heights (compact 32/32, default 40/36, spacious 48/44). Text colours come
 * from theme-token Tailwind classes (`text-tone-ink-secondary`,
 * `bg-tone-bg-selected`, …) so the NSH table parts follow theme changes; the
 * chrome around it (toolbar, cards, empty, error, skeleton, selection bar,
 * edge fades) uses the same token functions as the other Tone looks.
 */
import type { TextStyle, ViewStyle } from "nsh";
import type { DataTableClasses } from "nsh/base";
import {
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { cardStyle } from "./surface";

export type ToneDataTableDensity = "compact" | "default" | "spacious";

export const DATA_TABLE_ROW_HEIGHTS: Record<ToneDataTableDensity, number> = {
  compact: 32,
  default: 40,
  spacious: 48,
};

export const DATA_TABLE_HEADER_HEIGHTS: Record<ToneDataTableDensity, number> = {
  compact: 32,
  default: 36,
  spacious: 44,
};

/** Vertical cell padding per density (Tone: compact 6, default 10, spacious 14). */
export const DATA_TABLE_ROW_PAD: Record<ToneDataTableDensity, number> = {
  compact: 6,
  default: 10,
  spacious: 14,
};

export interface DataTableLookOptions {
  density?: Live<ToneDataTableDensity | undefined>;
  style?: Live<ViewStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
}

export function dataTableLook(options: DataTableLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const density = () => read(options.density) ?? "default";
  const rowHeight = () => DATA_TABLE_ROW_HEIGHTS[density()];
  const headerHeight = () => DATA_TABLE_HEADER_HEIGHTS[density()];

  return {
    rowHeight,
    headerHeight,
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        minWidth: 0,
        flexDirection: "column",
        gap: 12,
        ...(read(options.style) ?? {}),
      };
    },
    get surfaceStyle(): ViewStyle {
      return {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
        backgroundColor: toneColor("tone-bg-card"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
        ...(read(options.wrapperStyle) ?? {}),
      };
    },
    get toolbarStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get toolbarMainStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get toolbarActionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
      };
    },
    searchWidthStyle(cards: boolean): ViewStyle {
      return { width: cards ? "100%" : 200, flexShrink: 0 };
    },
    facetWidthStyle(cards: boolean): ViewStyle {
      return { width: cards ? "100%" : 176, flexShrink: 0 };
    },
    get selectionBarStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: toneColor("tone-bg-popover"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: m.radii.md,
        boxShadow: toneFinishes().elevation.shadowSm,
      };
    },
    get selectionTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
      };
    },
    get cardsStyle(): ViewStyle {
      return { width: "100%", gap: 10 };
    },
    get cardsHeadStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 4,
      };
    },
    cardsTotalStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    cardStyle(selected: boolean): ViewStyle {
      return {
        ...cardStyle({ padding: 14, style: { gap: 0 } }),
        ...(selected
          ? { backgroundColor: toneColor("tone-bg-selected"), borderColor: toneColor("tone-primary") }
          : {}),
      };
    },
    cardHoverStyle(selected: boolean): ViewStyle | undefined {
      if (selected) return undefined;
      return {
        borderColor: toneColor("tone-border-hover"),
        boxShadow: toneFinishes().elevation.shadowSm,
        ...transitionStyle(axis, "border-color", { durationMs: 160 }),
      };
    },
    get cardActiveStyle(): ViewStyle {
      return { scale: 0.99 };
    },
    get cardFocusVisibleStyle(): ViewStyle {
      return { boxShadow: `${toneFinishes().elevation.shadowCard}, ${focusRing()}` };
    },
    get cardHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
      };
    },
    get cardTitleWrapStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get cardCheckboxWrapStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    get cardTitleTextStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        flexShrink: 1,
      };
    },
    get cardActionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
      };
    },
    get cardDetailsStyle(): ViewStyle {
      return {
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingTop: 6,
        width: "100%",
      };
    },
    cardDetailRowStyle(last: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingVertical: 6,
        ...(last ? {} : { borderBottomWidth: 1, borderBottomColor: toneColor("tone-border-subtle") }),
      };
    },
    get cardDetailLabelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
    get cardDetailValueStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        textAlign: "end",
      };
    },
    get errorWrapStyle(): ViewStyle {
      return {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 32,
      };
    },
    get errorTextStyle(): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        color: toneColor("tone-danger-ink"),
        textAlign: "center",
      };
    },
    get emptyWrapStyle(): ViewStyle {
      return {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 28,
      };
    },
    get emptyTitleStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 600,
        color: toneColor("tone-ink"),
        textAlign: "center",
      };
    },
    get emptyDescriptionStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    get emptyActionStyle(): ViewStyle {
      return { marginTop: 4 };
    },
    get skeletonWrapStyle(): ViewStyle {
      return { width: "100%" };
    },
    skeletonHeaderStyle(): ViewStyle {
      return {
        width: "100%",
        height: headerHeight(),
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        gap: 12,
        backgroundColor: toneColor("tone-bg-subtle"),
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    skeletonHeaderTextStyle(align: "left" | "right" | undefined): TextStyle {
      return {
        flexGrow: 1,
        flexBasis: 0,
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        textAlign: align === "right" ? "right" : "left",
        numberOfLines: 1,
      };
    },
    skeletonRowStyle(): ViewStyle {
      return {
        width: "100%",
        height: rowHeight(),
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
      };
    },
    skeletonCellStyle(): ViewStyle {
      return { flexGrow: 1, flexBasis: 0, minWidth: 0 };
    },
    cellTextStyle(align: "left" | "right" | undefined): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 400,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
        textAlign: align === "right" ? "right" : "left",
      };
    },
    headTextStyle(align: "left" | "right" | undefined): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
        textAlign: align === "right" ? "right" : "left",
        numberOfLines: 1,
      };
    },
    headLabelStyle(align: "left" | "right" | undefined): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: align === "right" ? "flex-end" : "flex-start",
      };
    },
    cellWrapStyle(align: "left" | "right" | undefined): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: align === "right" ? "flex-end" : "flex-start",
      };
    },
    get checkboxCellStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
      };
    },
    get tableClasses(): DataTableClasses {
      return {
        header: "bg-tone-bg-subtle border-b border-tone-border",
        headerCell: "px-3",
        headerContent: "gap-1",
        headerCellSelected: "bg-tone-bg-selected",
        headerCellDragging: "opacity-50",
        groupCell: "bg-tone-bg-subtle border-b border-r border-tone-border px-3 text-tone-ink-secondary",
        sortIndicator: "text-tone-ink-muted rounded-sm",
        sortAscending:
          "text-tone-ink-muted opacity-50 selected:text-tone-ink-secondary selected:opacity-100",
        sortDescending:
          "text-tone-ink-muted opacity-50 selected:text-tone-ink-secondary selected:opacity-100",
        row: "border-b border-tone-border-subtle",
        rowHover: "bg-tone-bg-hover",
        rowSelected: "bg-tone-bg-selected",
        rowActive: "bg-tone-bg-active",
        cell: "px-3 text-tone-ink-secondary",
        cellSelected: "bg-tone-bg-selected",
        cellColumnSelected: "bg-tone-bg-selected",
        cellActive: "bg-tone-bg-active",
        rowHeader: "px-3 text-tone-ink-muted",
        rowHeaderCorner: "bg-tone-bg-subtle",
        rowHeaderHighlighted: "bg-tone-bg-selected",
        fixedEdge: "bg-tone-border",
        resizeHandle: "bg-tone-border",
        moveIndicator: "bg-tone-primary",
      };
    },
    fadeStyle(side: "start" | "end"): ViewStyle {
      const edge = toneColor("tone-bg-card");
      const gradient =
        side === "start"
          ? `linear-gradient(to right, ${edge} 0%, transparent 100%)`
          : `linear-gradient(to left, ${edge} 0%, transparent 100%)`;
      return {
        position: "absolute",
        top: 0,
        bottom: 0,
        width: 24,
        pointerEvents: "none",
        ...(side === "start" ? { left: 0 } : { right: 0 }),
        backgroundImage: gradient,
      };
    },
  };
}
