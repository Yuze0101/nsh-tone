/**
 * Settings section look: `ToneSettingsSection` (catalog "Settings Section"
 * 设置区块, registry item `navigation`, source module `shells`).
 *
 * Tone's responsive settings row: a two-column layout from the 768pt `md`
 * breakpoint up (left column one third for the title, status and hint; right
 * column two thirds for the surface and body) that stacks to one column below
 * 768pt. The left column holds a wrapping title row (15pt/600 ink title with
 * −0.01em heading tracking plus an optional status slot, 6pt inline gap) and
 * a 13pt muted hint at relaxed 1.6 leading. The right side wraps `children`
 * in the `.tone-card` surface by default (card fill, 1pt `tone-border`, 16pt
 * continuous corners, `shadowCard`, clipped, 20pt `cardP` body padding) with
 * an optional footer bar inside the card (1pt subtle top rule, `subtle`
 * fill, `cardP` horizontal padding, 12pt vertical padding, wrapping
 * space-between row with a 12pt gap). With `surface={false}` children render
 * bare in the right column. `bordered` adds a 1pt `tone-border` top rule and
 * 24pt top padding to the root.
 *
 * NSH deviations: the `md:` breakpoint reads `windowSize().width` (or the
 * `viewportWidth` prop) instead of a CSS media query; `class` / `className`,
 * `contentClassName`, `testID`, `style` and `viewportWidth` are NSH additions;
 * the title uses `role="header"` with level 2 rather than an HTML `<h2>`.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { windowSize } from "nsh";
import { read, toneColor, toneFinishes, useLookAxis, type Live } from "./common";
export type { Live } from "./common";

/** Tailwind `md` breakpoint: the section becomes two columns from 768pt up. */
export const SETTINGS_SECTION_MD_BREAKPOINT = 768;
/** Root gap between columns on desktop (`tone-gap-section` = 24pt). */
export const SETTINGS_SECTION_GAP = 24;
/** Root gap when stacked on narrow windows (`gap-4` = 16pt). */
export const SETTINGS_SECTION_STACK_GAP = 16;
/** Top padding when bordered (`tone-gap-section` = 24pt). */
export const SETTINGS_SECTION_BORDER_PAD_TOP = 24;
/** Title row inline gap (`tone-gap-inline` = 6pt). */
export const SETTINGS_SECTION_TITLE_GAP = 6;
/** Left column spacing between the title row and the hint. */
export const SETTINGS_SECTION_LEFT_GAP = 6;
/** Footer horizontal / vertical padding is matched to the card body padding. */
export const SETTINGS_SECTION_FOOTER_PAD_Y = 12;

/** Whether the section is in its two-column layout: window width at least 768pt. */
export function isSettingsSectionWide(windowWidth?: number | null): boolean {
  return (
    typeof windowWidth === "number" &&
    Number.isFinite(windowWidth) &&
    windowWidth >= SETTINGS_SECTION_MD_BREAKPOINT
  );
}

export interface SettingsSectionLookOptions {
  surface?: Live<boolean | undefined>;
  bordered?: Live<boolean | undefined>;
  /** Window width for the 768pt `md` breakpoint (pass `windowSize().width`). */
  viewportWidth?: Live<number | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function settingsSectionLook(options: SettingsSectionLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const bordered = () => !!read(options.bordered);
  const surface = () => read(options.surface, true) !== false;
  const width = (): number | undefined => {
    const explicit = read(options.viewportWidth);
    if (explicit !== undefined) return explicit;
    const w = windowSize();
    return w && typeof w.width === "number" ? w.width : undefined;
  };
  const wide = () => isSettingsSectionWide(width());

  return {
    axis,
    get wide(): boolean {
      return wide();
    },
    get surface(): boolean {
      return surface();
    },
    /** Root: row with the section gap on desktop, stacked 16pt column below 768pt; bordered adds rule + top pad. */
    get rootStyle(): ViewStyle {
      return {
        ...(wide()
          ? {
              flexDirection: "row",
              alignItems: "flex-start",
              gap: SETTINGS_SECTION_GAP,
            }
          : {
              flexDirection: "column",
              alignItems: "stretch",
              gap: SETTINGS_SECTION_STACK_GAP,
            }),
        width: "100%",
        minWidth: 0,
        ...(bordered()
          ? {
              borderTopWidth: 1,
              borderTopColor: toneColor("tone-border"),
              paddingTop: SETTINGS_SECTION_BORDER_PAD_TOP,
            }
          : {}),
        ...(read(options.style) ?? {}),
      };
    },
    /** Left column: one third on desktop, full width stacked; column with 6pt gap. */
    get leftStyle(): ViewStyle {
      return {
        ...(wide()
          ? { width: "33.333%", flexGrow: 0, flexShrink: 0, flexBasis: "33.333%" }
          : { width: "100%" }),
        minWidth: 0,
        flexDirection: "column",
        gap: SETTINGS_SECTION_LEFT_GAP,
      };
    },
    get titleRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: SETTINGS_SECTION_TITLE_GAP,
        minWidth: 0,
      };
    },
    /** Section title: 15pt/600 ink with slight heading tracking. */
    get titleStyle(): TextStyle {
      const size = m().text.base;
      return {
        fontSize: size,
        fontWeight: 600,
        lineHeight: Math.round(size * 1.4 * 100) / 100,
        letterSpacing: -0.15,
        color: toneColor("tone-ink"),
      };
    },
    get statusStyle(): ViewStyle {
      return { flexShrink: 0, flexDirection: "row", alignItems: "center" };
    },
    /** Hint: 13pt muted, relaxed 1.6 leading, wraps. */
    get hintStyle(): TextStyle {
      const size = m().text.sm;
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.6 * 100) / 100,
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Right column: fills the remaining two thirds on desktop, full width stacked. */
    get rightStyle(): ViewStyle {
      return {
        ...(wide() ? { flexGrow: 1, flexShrink: 1, flexBasis: 0 } : { width: "100%" }),
        minWidth: 0,
      };
    },
    /** `.tone-card` surface: card fill, 1pt tone-border, 16pt continuous corners, shadowCard, clipped. */
    get cardStyle(): ViewStyle {
      const metrics = m();
      return {
        backgroundColor: toneColor("tone-bg-card"),
        borderColor: toneColor("tone-border"),
        borderWidth: 1,
        borderRadius: metrics.radii.lg,
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowCard,
        overflow: "hidden",
        width: "100%",
        minWidth: 0,
      };
    },
    /** Body padding inside the card (`tone-card-p` = 20pt). */
    get contentStyle(): ViewStyle {
      return {
        padding: m().cardP,
        minWidth: 0,
      };
    },
    /** Bare (non-surface) body. */
    get flatStyle(): ViewStyle {
      return { width: "100%", minWidth: 0 };
    },
    /** Footer bar inside the card: subtle fill, subtle top rule, card padding. */
    get footerStyle(): ViewStyle {
      const metrics = m();
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: metrics.cardP,
        paddingVertical: SETTINGS_SECTION_FOOTER_PAD_Y,
        minWidth: 0,
      };
    },
  };
}
