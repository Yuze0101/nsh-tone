/**
 * TOC look: Tone's table of contents for docs pages.
 *
 * Desktop: a 10/6pt-padded 10pt-radius row list (2pt gap) with an optional
 * header (12pt `menu` glyph + 13pt/500 muted title, 10pt inset, 8pt below).
 * Rows are 13pt/400 secondary-ink links (line height 18) that truncate,
 * indent 10 + depth × 12pt at the start and pad 10pt at the end; the active
 * row is 500 ink over an absolute `tone-bg-selected` 10pt-radius overlay that
 * travels with an NSH `sharedElement` spring (`TOC_INDICATOR_SPRING`), while
 * inactive hover rows fill `tone-bg-hover` and lift to ink. Badges are 12pt/500
 * ink-muted pills on `tone-bg-subtle` (6pt radius, 6/2pt padding). Touch rows
 * (mobile bottom sheet) grow to 44pt min height with 8pt vertical padding and
 * 14pt/20 text. The mobile bar renders a sticky glass trigger (floating glass,
 * 10pt radius, 14/8pt padding, 44pt min height) with a 14pt menu glyph, 13pt/500
 * muted title, `/` separator, truncating 13pt/500 ink active title and a
 * 14pt chevron turning 180° over the 160ms control curve.
 */
import { safeArea, windowSize, type TextStyle, type ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  read,
  toneColor,
  toneNum,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { glassSurfaceLook } from "./surface";

export interface TocLookOptions {
  /** Mirror the logical start indentation for right-to-left locales. */
  rtl?: Live<boolean | undefined>;
  /** More style on the root landmark (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export interface TocRowState {
  /** Touch rows live in the mobile sheet (44pt min height, 14pt text). */
  touch: boolean;
  active?: boolean;
  hovered?: boolean;
  /** Resolved nesting depth (0..3). */
  depth?: number;
}

export interface TocLabelState {
  touch: boolean;
  active?: boolean;
  hovered?: boolean;
}

/** Tone's snappy spring for the active indicator travel. */
export const TOC_INDICATOR_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 } as const;

export function tocLook(options: TocLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const rtl = () => !!read(options.rtl);
  const reduced = () => {
    const state = axis.motion.state();
    return state.reduced || state.instant;
  };

  return {
    get rtl(): boolean {
      return rtl();
    },
    /** Root landmark: sticky glass-overlay bar on mobile; min-width-0 column on desktop. */
    rootStyle(mobile: boolean): ViewStyle {
      const base: ViewStyle = { direction: rtl() ? "rtl" : "ltr" };
      if (mobile) {
        return {
          ...base,
          position: "sticky",
          top: Math.max(8, safeArea()?.top ?? 0),
          zIndex: toneNum("tone-z-sticky"),
          ...(read(options.style) ?? {}),
        };
      }
      return { ...base, minWidth: 0, ...(read(options.style) ?? {}) };
    },
    /** Desktop header row: 6pt gap, 10pt inset, 8pt below. */
    get headerStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, marginBottom: 8 };
    },
    /** Header leading glyph size: 12pt. */
    get headerIconSize(): number {
      return 12;
    },
    /** Header glyph tint: muted ink. */
    get headerIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Header title: 13pt/500 muted, line height 18. */
    get headerTextStyle(): TextStyle {
      return { fontSize: m.text.sm, fontWeight: 500, lineHeight: 18, color: toneColor("tone-ink-muted") };
    },
    /** Desktop list scroll host: hugs content until the frame constrains it. */
    get listScrollStyle(): ViewStyle {
      return { flexGrow: 0, flexShrink: 1, minHeight: 0 };
    },
    /** Sheet list scroll host: hugs content up to half the window height. */
    get sheetListScrollStyle(): ViewStyle {
      return {
        flexGrow: 0,
        flexShrink: 1,
        maxHeight: Math.max(200, Math.round(windowSize().height * 0.5)),
      };
    },
    /** Rows column: 2pt gap. */
    get listStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2 };
    },
    /** Row surface: transparent, 10pt radius, start indent 10 + depth × 12, 10pt end padding, 6/8pt vertical. */
    rowStyle(state: TocRowState): ViewStyle {
      const indent = 10 + (state.depth ?? 0) * 12;
      return {
        position: "relative",
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingStart: indent,
        paddingEnd: 10,
        paddingVertical: state.touch ? 8 : 6,
        minHeight: state.touch ? 44 : undefined,
        borderWidth: 0,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        backgroundColor: state.active
          ? "transparent"
          : state.hovered
            ? toneColor("tone-bg-hover")
            : "transparent",
        ...transitionStyle(axis, "color, background-color", {
          durationMs: TONE_DURATIONS.micro ?? 110,
          easing: "out",
        }),
      };
    },
    get rowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Label wrapper over the active overlay: relative zIndex 1, shrinkable. */
    get labelWrapStyle(): ViewStyle {
      return { position: "relative", zIndex: 1, flexDirection: "row", alignItems: "center", flexShrink: 1, minWidth: 0 };
    },
    /** Row label: 13pt/400 secondary ink (14pt touch), active 500 ink, hover ink; single-line truncated. */
    labelStyle(state: TocLabelState): TextStyle {
      return {
        fontSize: state.touch ? 14 : m.text.sm,
        lineHeight: state.touch ? 20 : 18,
        fontWeight: state.active ? 500 : 400,
        color: toneColor(state.active || state.hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    /** Whether the active overlay travels with a shared-element spring (full motion only). */
    get indicatorMotion(): boolean {
      return !axis.motion.state().reduced;
    },
    /** Active row fill: absolute inset-0, 10pt radius, `tone-bg-selected`. */
    get indicatorStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 0,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-bg-selected"),
        pointerEvents: "none",
      };
    },
    /** Badge pill: 6pt radius, `tone-bg-subtle` fill, 6/2pt padding, over the overlay. */
    get badgeStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.sm,
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: 6,
        paddingVertical: 2,
        flexShrink: 0,
      };
    },
    /** Badge text: 12pt/500 muted ink, tabular. */
    get badgeTextStyle(): TextStyle {
      return {
        fontSize: m.text.xs,
        fontWeight: 500,
        lineHeight: 16,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Mobile sticky trigger: floating glass, 10pt radius, 14/8pt padding, 44pt min height. */
    get mobileTriggerStyle(): ViewStyle {
      return {
        ...glassSurfaceLook("floating"),
        width: "100%",
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderWidth: 1,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
      };
    },
    get mobileTriggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Trigger leading group: menu glyph + title + separator + active title. */
    get mobileLeadingStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, minWidth: 0, flexShrink: 1 };
    },
    get mobileIconSize(): number {
      return 14;
    },
    get mobileIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Trigger title: 13pt/500 muted, non-shrinking. */
    get mobileTitleStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: 18,
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
    /** `/` between title and active section: 13pt `tone-border-strong`. */
    get mobileSeparatorStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: 18,
        color: toneColor("tone-border-strong"),
        flexShrink: 0,
      };
    },
    /** Active section title in the trigger: 13pt/500 ink, truncating. */
    get mobileActiveTitleStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: 18,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    /** Chevron box: 14pt square turning 180° when the sheet is open over 160ms out. */
    mobileChevronWrapStyle(open: boolean): ViewStyle {
      return {
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", {
          durationMs: TONE_DURATIONS.control ?? 160,
          easing: "out",
        }),
      };
    },
    get mobileChevronSize(): number {
      return 14;
    },
    get mobileChevronTint(): string {
      return toneColor("tone-ink-muted");
    },
    /** Whether jumping to a section scrolls smoothly (full motion only). */
    get scrollAnimated(): boolean {
      return !reduced();
    },
  };
}
