/**
 * Page header look: `TonePageHeader` (catalog "Page Header" 页头, registry
 * item `navigation`, source module `shells`).
 *
 * Tone's standard page heading: a column with an 8pt gap and a 20pt bottom
 * padding above a 1pt `tone-border` bottom rule when `bordered` (default).
 * Optional breadcrumb row; then a row (wrapping to a column below the 640pt
 * `sm` breakpoint) with a flex-1 left column (4pt gap): title row (10pt gap)
 * holding the display heading (25pt `2xl`, 600, ink, −0.022em tracking,
 * 1.12 leading) and optional status slot, and a 13pt muted tabular metadata
 * row (12pt gap); and a right-aligned actions row (8pt gap, wrapping).
 *
 * Pure helpers: `resolvePageHeaderLabels` (no locale copy needed today; kept
 * as a stable export point for future a11y labels).
 *
 * NSH deviations: the `sm:` breakpoint reads `windowSize().width` (or the
 * `viewportWidth` prop) instead of a CSS media query; `headingAs` maps to the
 * `role="header"` + `accessibilityLevel` 1/2/3 instead of an HTML `<h1-3>`
 * tag; `class` / `className`, `testID`, `style` and `viewportWidth` are NSH
 * additions.
 */
import { windowSize, type TextStyle, type ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";
export type { Live } from "./common";

/** Tailwind `sm` breakpoint: the header switches from stacked to a row from 640pt up. */
export const PAGE_HEADER_SM_BREAKPOINT = 640;
/** Root column gap (`gap-2`). */
export const PAGE_HEADER_GAP = 8;
/** Bottom padding above the rule when bordered (`pb-5`). */
export const PAGE_HEADER_PAD_BOTTOM = 20;
/** Title row inline gap (Tone `tone-gap-inline`, 10pt in the shell). */
export const PAGE_HEADER_TITLE_GAP = 10;
/** Left column gap (`gap-1`). */
export const PAGE_HEADER_LEFT_GAP = 4;
/** Metadata row gap (`gap-3`). */
export const PAGE_HEADER_META_GAP = 12;
/** Actions row gap (`gap-2`). */
export const PAGE_HEADER_ACTIONS_GAP = 8;
/** Display heading tracking in em (`tone-tracking-display`). */
export const PAGE_HEADER_TITLE_TRACKING = -0.022;

export type TonePageHeaderHeadingAs = "h1" | "h2" | "h3";

/** Heading level for the title (`h1` → 1, `h2` → 2, `h3` → 3). */
export function resolvePageHeaderHeadingLevel(headingAs?: TonePageHeaderHeadingAs | null): number {
  return headingAs === "h2" ? 2 : headingAs === "h3" ? 3 : 1;
}

/** Whether the header stacks its main row: window width below 640pt. */
export function isPageHeaderNarrow(windowWidth?: number | null): boolean {
  return typeof windowWidth === "number" && Number.isFinite(windowWidth) && windowWidth < PAGE_HEADER_SM_BREAKPOINT;
}

export interface PageHeaderLookOptions {
  bordered?: Live<boolean | undefined>;
  /** Window width for the 640pt `sm` breakpoint (pass `windowSize().width`). */
  viewportWidth?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function pageHeaderLook(options: PageHeaderLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const bordered = () => read(options.bordered, true) !== false;
  const width = (): number | undefined => {
    const explicit = read(options.viewportWidth);
    if (explicit !== undefined) return explicit;
    const w = windowSize();
    return w && typeof w.width === "number" ? w.width : undefined;
  };
  const narrow = () => isPageHeaderNarrow(width());

  return {
    axis,
    get narrow(): boolean {
      return narrow();
    },
    /** Root: column, 8pt gap, 20pt bottom padding and a 1pt rule when bordered. */
    get rootStyle(): ViewStyle {
      return {
        flexDirection: "column",
        alignItems: "stretch",
        gap: PAGE_HEADER_GAP,
        width: "100%",
        minWidth: 0,
        ...(bordered()
          ? {
              paddingBottom: PAGE_HEADER_PAD_BOTTOM,
              borderBottomWidth: 1,
              borderBottomColor: toneColor("tone-border"),
            }
          : {}),
        ...(read(options.style) ?? {}),
      };
    },
    get breadcrumbStyle(): ViewStyle {
      return { minWidth: 0 };
    },
    /** Main row: row on wide screens, column on narrow windows. */
    get rowStyle(): ViewStyle {
      if (narrow()) {
        return {
          flexDirection: "column",
          alignItems: "stretch",
          gap: 12,
          width: "100%",
          minWidth: 0,
        };
      }
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 12,
        width: "100%",
        minWidth: 0,
      };
    },
    get leftStyle(): ViewStyle {
      return {
        flexGrow: 1,
        flexShrink: 1,
        flexBasis: narrow() ? undefined : 0,
        minWidth: 0,
        flexDirection: "column",
        gap: PAGE_HEADER_LEFT_GAP,
      };
    },
    get titleRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: PAGE_HEADER_TITLE_GAP,
        minWidth: 0,
      };
    },
    /** Display heading: 25pt `2xl`, 600, ink, −0.022em tracking, 1.12 leading. */
    get titleStyle(): TextStyle {
      const metrics = m();
      const size = metrics.text["2xl"] ?? 25;
      return {
        fontSize: size,
        fontWeight: 600,
        lineHeight: Math.round(size * 1.12 * 100) / 100,
        letterSpacing: Math.round(size * PAGE_HEADER_TITLE_TRACKING * 100) / 100,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get statusStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center" };
    },
    /** Meta row: 13pt muted, 12pt gap, wrapping. */
    get metaStyle(): TextStyle {
      return {
        fontSize: m().text.sm,
        lineHeight: 20,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    get metaRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: PAGE_HEADER_META_GAP,
        minWidth: 0,
      };
    },
    /** Actions row: 8pt gap, wrapping, non-shrinking. */
    get actionsStyle(): ViewStyle {
      return {
        flexShrink: 0,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: PAGE_HEADER_ACTIONS_GAP,
      };
    },
  };
}
