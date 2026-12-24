/**
 * Table look: Tone's semantic table primitives.
 *
 * Follows Tone's `ToneTable`: a bordered paper card (1px `tone-border`,
 * 16pt corners, `tone-bg-card`, `shadowCard`) wrapping a horizontal/vertical
 * scroll viewport with gradient edge fades; density `compact` / `default` /
 * `spacious` changes cell padding; the header row is `tone-bg-subtle` with a
 * 1pt `tone-border` bottom edge and optional sticky positioning; body rows
 * have subtle dividers, hover `tone-bg-hover`, selected `tone-bg-selected`;
 * footer is `tone-bg-subtle` with a 1pt top border; captions are 13pt
 * `tone-ink-muted` centred; head cells are 13pt/500 `tone-ink-secondary`,
 * data cells 13pt `tone-ink-secondary` with tabular numerals; sortable head
 * buttons show `↑`/`⇅` glyphs and a double-ring focus.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";

export type ToneTableDensity = "compact" | "default" | "spacious";
export type ToneTableSortDirection = "asc" | "desc" | null;
export type ToneTableSection = "header" | "body" | "footer";

export interface TableLookOptions {
  bordered?: Live<boolean | undefined>;
  density?: Live<ToneTableDensity | undefined>;
  stickyHeader?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
  wrapperStyle?: Live<ViewStyle | undefined>;
  scrollStyle?: Live<ViewStyle | undefined>;
}

const HEAD_PAD: Record<ToneTableDensity, { x: number; y: number }> = {
  compact: { x: 12, y: 8 },
  default: { x: 14, y: 10 },
  spacious: { x: 16, y: 12 },
};

const CELL_PAD: Record<ToneTableDensity, { x: number; y: number }> = {
  compact: { x: 12, y: 6 },
  default: { x: 14, y: 10 },
  spacious: { x: 16, y: 14 },
};

export function tableLook(options: TableLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const density = () => read(options.density) ?? "default";
  const bordered = () => read(options.bordered, true);
  const sticky = () => !!read(options.stickyHeader);

  return {
    get wrapperStyle(): ViewStyle {
      const base: ViewStyle = {
        position: "relative",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
      };
      if (bordered()) {
        return {
          ...base,
          backgroundColor: toneColor("tone-bg-card"),
          borderWidth: 1,
          borderColor: toneColor("tone-border"),
          borderRadius: m.radii.lg,
          borderCurve: "continuous",
          boxShadow: toneFinishes().elevation.shadowCard,
          ...(read(options.wrapperStyle) ?? {}),
        };
      }
      return {
        ...base,
        backgroundColor: toneColor("tone-bg-surface"),
        ...(read(options.wrapperStyle) ?? {}),
      };
    },
    scrollStyle(maxHeight?: number): ViewStyle {
      return {
        width: "100%",
        ...(maxHeight !== undefined ? { maxHeight } : {}),
        ...(read(options.scrollStyle) ?? {}),
      };
    },
    get tableStyle(): ViewStyle {
      return {
        width: "100%",
        ...(read(options.style) ?? {}),
      };
    },
    get headerStyle(): ViewStyle {
      return {
        width: "100%",
        backgroundColor: toneColor("tone-bg-subtle"),
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
        ...(sticky() ? { position: "sticky", top: 0, zIndex: 2 } : {}),
      };
    },
    get bodyStyle(): ViewStyle {
      return { width: "100%" };
    },
    get footerStyle(): ViewStyle {
      return {
        width: "100%",
        backgroundColor: toneColor("tone-bg-subtle"),
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border"),
      };
    },
    rowStyle(section: ToneTableSection, selected: boolean): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "stretch",
        backgroundColor: selected ? toneColor("tone-bg-selected") : "transparent",
        ...(section === "body"
          ? { borderBottomWidth: 1, borderBottomColor: toneColor("tone-border-subtle") }
          : {}),
        ...transitionStyle(axis, "background-color"),
      };
    },
    rowHoverStyle(section: ToneTableSection, selected: boolean): ViewStyle | undefined {
      if (section !== "body" || selected) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get rowActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    headCellStyle(align: "start" | "center" | "end"): ViewStyle {
      const pad = HEAD_PAD[density()];
      return {
        flexGrow: 1,
        flexBasis: 0,
        minWidth: 0,
        paddingHorizontal: pad.x,
        paddingVertical: pad.y,
      };
    },
    cellStyle(section: ToneTableSection, align: "start" | "center" | "end"): ViewStyle {
      const pad = CELL_PAD[density()];
      return {
        flexGrow: 1,
        flexBasis: 0,
        minWidth: 0,
        paddingHorizontal: pad.x,
        paddingVertical: pad.y,
        ...(section === "footer" ? { backgroundColor: "transparent" } : {}),
      };
    },
    headTextStyle(align: "start" | "center" | "end"): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        textAlign: align,
        fontVariant: ["tabular-nums"],
        numberOfLines: 1,
      };
    },
    cellTextStyle(section: ToneTableSection, align: "start" | "center" | "end"): TextStyle {
      const footer = section === "footer";
      return {
        fontSize: m.text.sm,
        fontWeight: footer ? 500 : 400,
        color: toneColor(footer ? "tone-ink" : "tone-ink-secondary"),
        textAlign: align,
        fontVariant: ["tabular-nums"],
      };
    },
    sortButtonStyle(align: "start" | "center" | "end", densityValue: ToneTableDensity): ViewStyle {
      return {
        flexDirection: align === "end" ? "row-reverse" : "row",
        alignItems: "center",
        alignSelf: align === "end" ? "flex-end" : align === "center" ? "center" : "flex-start",
        gap: 4,
        paddingHorizontal: 0,
        paddingVertical: 0,
        borderWidth: 0,
        borderRadius: m.radii.sm,
        backgroundColor: "transparent",
        minHeight: axis.pointer || densityValue === "compact" ? undefined : 44,
        ...transitionStyle(axis, "background-color"),
      };
    },
    get sortButtonHoverStyle(): ViewStyle | undefined {
      return undefined;
    },
    get sortButtonActiveStyle(): ViewStyle {
      return { opacity: 0.8 };
    },
    get sortButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    sortGlyphStyle(active: boolean): TextStyle {
      return {
        fontSize: 12,
        lineHeight: 12,
        color: toneColor(active ? "tone-ink-secondary" : "tone-ink-muted"),
        numberOfLines: 1,
      };
    },
    sortGlyphBoxStyle(desc: boolean): ViewStyle {
      return {
        width: 12,
        height: 12,
        alignItems: "center",
        justifyContent: "center",
        transform: desc ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: 110 }),
      };
    },
    get captionStyle(): TextStyle {
      return {
        paddingVertical: 10,
        textAlign: "center",
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
      };
    },
    fadeStyle(side: "start" | "end"): ViewStyle {
      const edge = toneColor(bordered() ? "tone-bg-card" : "tone-bg-surface");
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
