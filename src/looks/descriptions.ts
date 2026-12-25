/**
 * Descriptions look: Tone's bordered key-value metadata card
 * (`.tone-card` + hairline grid).
 *
 * Bordered (default): a card surface (`tone-bg-card`, 1pt `tone-border`,
 * 16pt continuous corners, `tone-shadow-card`, clipped overflow) with an
 * optional header row (16pt/600 tracked ink title + trailing extras, 20pt
 * side padding, 14pt vertical, bottom hairline) above a CSS grid whose cells
 * carry 1pt `tone-border-subtle` left/top hairlines, pulled −1pt up/left so
 * the grid lines meet the card edge; cell padding is 14/8 (`compact`),
 * cardP/12 (`default`) or cardP/16 (`spacious`). Unbordered drops the card and
 * lines, using a 24pt column / 16pt row gap and no cell padding.
 *
 * Columns respond to the window width like Tone's Tailwind breakpoints: below
 * 640pt one column; 640–1023 at most two; 1024+ the requested count (1–4).
 * Spans clamp to the effective column count (1 below 640, min(span, cols)
 * above; `full` spans the row).
 *
 * Vertical layout stacks the 13pt/500 muted label above the 14pt/500 tabular
 * ink value (4pt gap); horizontal places them on one baseline (16pt gap) with
 * the label capped at 45% and the value right-aligned.
 */
import { windowSize, type TextStyle, type ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { read, toneColor, useLookAxis, type Live } from "./common";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type ToneDescriptionsColumnCount = 1 | 2 | 3 | 4;
export type ToneDescriptionsLayout = "horizontal" | "vertical";
export type ToneDescriptionsDensity = "compact" | "default" | "spacious";
export type ToneDescriptionSpan = 1 | 2 | 3 | 4 | "full";

export interface DescriptionsLookOptions {
  columns?: Live<ToneDescriptionsColumnCount | undefined>;
  layout?: Live<ToneDescriptionsLayout | undefined>;
  density?: Live<ToneDescriptionsDensity | undefined>;
  bordered?: Live<boolean | undefined>;
  /** More style on the root (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export function descriptionsLook(options: DescriptionsLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const columns = (): ToneDescriptionsColumnCount => read(options.columns) ?? 2;
  const layout = (): ToneDescriptionsLayout => read(options.layout) ?? "vertical";
  const density = (): ToneDescriptionsDensity => read(options.density) ?? "default";
  const bordered = () => read(options.bordered) ?? true;
  const horizontal = () => layout() === "horizontal";
  const width = () => windowSize().width;
  const small = () => width() < 640;
  const wide = () => width() >= 1024;
  const columnCount = (): number => {
    const c = columns();
    if (c === 1) return 1;
    if (small()) return 1;
    if (!wide()) return Math.min(c, 2);
    return c;
  };
  const cellPad = (): { paddingHorizontal: number; paddingVertical: number } => {
    const d = density();
    if (d === "compact") return { paddingHorizontal: 14, paddingVertical: 8 };
    if (d === "spacious") return { paddingHorizontal: m.cardP, paddingVertical: 16 };
    return { paddingHorizontal: m.cardP, paddingVertical: 12 };
  };

  return {
    get columns(): ToneDescriptionsColumnCount {
      return columns();
    },
    get layout(): ToneDescriptionsLayout {
      return layout();
    },
    get density(): ToneDescriptionsDensity {
      return density();
    },
    get bordered(): boolean {
      return bordered();
    },
    /** Responsive column count for the current window width. */
    get columnCount(): number {
      return columnCount();
    },
    /** Effective column span for an item at the current width. */
    effectiveSpan(span: ToneDescriptionSpan | undefined): number {
      const cols = columnCount();
      if (span === undefined || span === 1) return 1;
      if (span === "full") return cols;
      if (cols === 1) return 1;
      if (!wide()) return Math.min(span, Math.min(columns(), 2), cols);
      return Math.min(span, cols);
    },
    /** Root: bordered card (fill, 1pt edge, 16pt continuous corners, shadow, clipped) or plain column. */
    get rootStyle(): ViewStyle {
      return {
        minWidth: 0,
        flexDirection: "column",
        ...(bordered()
          ? {
              backgroundColor: toneColor("tone-bg-card"),
              borderWidth: 1,
              borderColor: toneColor("tone-border"),
              borderRadius: m.radii.lg,
              borderCurve: "continuous",
              boxShadow: toneFinishes().elevation.shadowCard,
              overflow: "hidden",
            }
          : {}),
        ...(read(options.style) ?? {}),
      };
    },
    /** Header row: title + trailing extras; hairline under it when bordered. */
    get headerStyle(): ViewStyle {
      const base: ViewStyle = {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
      if (bordered()) {
        return {
          ...base,
          paddingHorizontal: m.cardP,
          paddingVertical: 14,
          borderBottomWidth: 1,
          borderColor: toneColor("tone-border"),
        };
      }
      return { ...base, marginBottom: 12 };
    },
    /** Header title: 15pt/600, heading tracking, ink. */
    get titleStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 600,
        lineHeight: m.text.base * 1.5,
        letterSpacing: -0.015 * m.text.base,
        color: toneColor("tone-ink"),
      };
    },
    /** Header extras: non-shrinking 8pt-gap row. */
    get extraStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 0 };
    },
    /** Grid: responsive CSS grid; bordered cells overlap the card edge with −1pt margins. */
    get gridStyle(): ViewStyle {
      const n = columnCount();
      const base: ViewStyle = {
        display: "grid",
        gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
      };
      if (bordered()) {
        return { ...base, marginLeft: -1, marginTop: -1 };
      }
      return { ...base, columnGap: 24, rowGap: 16 };
    },
    /** Cell: span, cell layout, hairline borders and density padding. */
    cellStyle(span?: ToneDescriptionSpan): ViewStyle {
      const effective = this.effectiveSpan(span);
      return {
        minWidth: 0,
        gridColumn: `span ${effective}`,
        ...(horizontal()
          ? { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 16 }
          : { flexDirection: "column", gap: 4 }),
        ...(bordered()
          ? {
              borderLeftWidth: 1,
              borderTopWidth: 1,
              borderColor: toneColor("tone-border-subtle"),
              ...cellPad(),
            }
          : {}),
      };
    },
    /** Label: 13pt/500 muted; horizontal caps at 45% of the cell. */
    get labelStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
        ...(horizontal() ? { maxWidth: "45%" } : {}),
      };
    },
    /** JSX label wrapper mirrors the label's shrink/max-width behaviour. */
    get labelWrapStyle(): ViewStyle {
      return horizontal() ? { maxWidth: "45%", flexShrink: 0, minWidth: 0 } : { flexShrink: 0, minWidth: 0 };
    },
    /** Value row: 6pt gap between value and copy button, end-aligned when horizontal. */
    get valueRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        flexShrink: 1,
        justifyContent: horizontal() ? "flex-end" : "flex-start",
      };
    },
    /** Value text: 14pt/500 tabular ink; mono optional; wraps at the available width. */
    valueTextStyle(mono?: boolean): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        lineHeight: m.text.caption * 1.5,
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        ...(mono ? { fontFamily: MONO_FONT } : {}),
        ...(horizontal() ? { textAlign: "end" } : {}),
      };
    },
    /** JSX value wrapper: shrinkable, end-aligned when horizontal. */
    get valueWrapStyle(): ViewStyle {
      return {
        flexShrink: 1,
        minWidth: 0,
        ...(horizontal() ? { alignItems: "flex-end" } : {}),
      };
    },
    /** Copy button: non-shrinking. */
    get copyStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    /** Empty fallback text shares the value style. */
    valueFallbackTextStyle(mono?: boolean): TextStyle {
      return this.valueTextStyle(mono);
    },
  };
}
