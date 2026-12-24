/**
 * Locale-switcher look: Tone's language picker across outline / ghost / icon /
 * glyph / segmented / inline forms and dialog / popover / menu surfaces.
 *
 * Triggers are 32pt (sm) / 36pt (md) controls with 10pt corners: outline is a
 * raised `tone-bg-surface` paper button with hairline edge, `shadowXs` +
 * specular top and 13pt/500 ink label; ghost is a quiet button with the short
 * code; icon is a square globe button; glyph is a square raised keycap button
 * showing the active script glyph. Tiles are 16pt-radius rows (48pt tall, 40pt
 * compact) with a 30pt / 24pt monochrome script-glyph keycap (selected uses
 * `tone-primary` + `bevelPrimary`, idle uses surface + hairline + `shadowXs`),
 * native endonym, optional subtitle and a selected dot (or check when glyphs
 * are hidden). Selected tiles take `tone-bg-surface`, `tone-border-strong` and
 * the raised paper shadow; idle tiles hover to `tone-bg-hover`. Panels are
 * solid-first popover paper (`tone-bg-popover`, hairline, `shadowPopover`)
 * with 22pt corners on popover/overflow and 16pt corners on the compact menu.
 * Segmented pills use the quiet `tone-bg-subtle` trough with a raised paper
 * active pill. Disabled controls dim to 45%; focus uses the double-ring halo.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";

export type ToneLocaleSwitcherVariant = "outline" | "ghost" | "icon" | "glyph" | "segmented" | "inline";
export type ToneLocaleSwitcherPresentation = "dialog" | "popover" | "menu";
export type ToneLocaleTriggerDisplay = "auto" | "name" | "short" | "glyph" | "icon";

export interface LocaleSwitcherLookOptions {
  variant?: Live<ToneLocaleSwitcherVariant | undefined>;
  size?: Live<"sm" | "md" | undefined>;
  open?: Live<boolean | undefined>;
  hovered?: Live<boolean | undefined>;
  disabled?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface LocaleTileState {
  selected: boolean;
  disabled: boolean;
  compact?: boolean;
}

function paperShadow(): string {
  const e = toneFinishes().elevation;
  return e.specularTop === "none" ? e.shadowXs : `${e.specularTop}, ${e.shadowXs}`;
}

export function localeSwitcherLook(options: LocaleSwitcherLookOptions = {}) {
  const axis = useLookAxis();
  const variant = () => (read(options.variant) ?? "outline") as ToneLocaleSwitcherVariant;
  const size = () => (read(options.size) ?? "sm") as "sm" | "md";
  const controlHeight = () => (size() === "md" ? axis.metrics().controlHMd : axis.metrics().controlHSm);
  const disabled = () => !!read(options.disabled);
  const open = () => !!read(options.open);
  const hovered = () => !!read(options.hovered);
  const hot = () => hovered() || open();

  return {
    /** Small monochrome globe drawn from strokes (no bundled globe icon in the 41-icon subset). */
    globeStyle(size: number): ViewStyle {
      return {
        width: size,
        height: size,
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    globeRingStyle(size: number, tint: string): ViewStyle {
      return { width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: tint };
    },
    globeEquatorStyle(size: number, tint: string): ViewStyle {
      return {
        position: "absolute",
        left: 0.75,
        right: 0.75,
        top: size / 2 - 0.75,
        height: 1.5,
        backgroundColor: tint,
        borderRadius: 1,
      };
    },
    globeMeridianStyle(size: number, tint: string): ViewStyle {
      return {
        position: "absolute",
        top: 0.75,
        bottom: 0.75,
        left: size * 0.3,
        width: size * 0.4,
        borderRadius: size,
        borderWidth: 1.5,
        borderColor: tint,
      };
    },
    tileHitSlop(compact = false): number | undefined {
      return hitSlopFor(compact ? 40 : 48, axis);
    },
    /** Trigger geometry and colour for the resolved display (`name` / `short` / `glyph` / `icon`). */
    triggerStyle(display: Exclude<ToneLocaleTriggerDisplay, "auto">): ViewStyle {
      const m = axis.metrics();
      const h = controlHeight();
      const square = display === "icon" || display === "glyph";
      const base: ViewStyle = {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        height: h,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        ...transitionStyle(axis, "background-color, border-color, color, box-shadow"),
      };
      if (display === "glyph") {
        return {
          ...base,
          width: h,
          borderWidth: 1,
          borderColor: toneColor(open() ? "tone-border-strong" : "tone-border"),
          backgroundColor: toneColor(open() ? "tone-bg-stage" : "tone-bg-surface"),
          boxShadow: paperShadow(),
          ...read(options.style),
        };
      }
      if (square) {
        return { ...base, width: h, ...read(options.style) };
      }
      if (display === "short") {
        return {
          ...base,
          gap: 6,
          paddingHorizontal: size() === "md" ? 10 : 8,
          backgroundColor: open() ? toneColor("tone-bg-stage") : "transparent",
          ...read(options.style),
        };
      }
      return {
        ...base,
        gap: 8,
        paddingHorizontal: size() === "md" ? 12 : 10,
        borderWidth: 1,
        borderColor: toneColor(open() ? "tone-border-strong" : "tone-border"),
        backgroundColor: toneColor(open() ? "tone-bg-stage" : "tone-bg-surface"),
        boxShadow: paperShadow(),
        ...read(options.style),
      };
    },
    triggerHoverStyle(display: Exclude<ToneLocaleTriggerDisplay, "auto">): ViewStyle | undefined {
      if (disabled() || open()) return undefined;
      if (display === "icon" || display === "short") return { backgroundColor: toneColor("tone-bg-hover") };
      if (display === "glyph") {
        return {
          borderWidth: 1,
          borderColor: toneColor("tone-border-strong"),
          backgroundColor: toneColor("tone-bg-hover"),
        };
      }
      return {
        borderColor: toneColor("tone-border-strong"),
        backgroundColor: toneColor("tone-bg-hover"),
      };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get triggerDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    get hitSlop(): number | undefined {
      return hitSlopFor(controlHeight(), axis);
    },
    triggerLabelStyle(display: Exclude<ToneLocaleTriggerDisplay, "auto">): TextStyle {
      const m = axis.metrics();
      if (display === "name") {
        return { fontSize: m.text.sm, fontWeight: 500, color: toneColor("tone-ink"), numberOfLines: 1 };
      }
      if (display === "glyph") {
        return {
          fontSize: m.text.xs,
          fontWeight: 600,
          color: toneColor("tone-ink"),
          letterSpacing: -0.02 * m.text.xs,
          numberOfLines: 1,
        };
      }
      return {
        fontSize: m.text.xs,
        fontWeight: 500,
        color: toneColor(hot() ? "tone-ink" : "tone-ink-secondary"),
        letterSpacing: 0.01 * m.text.xs,
        numberOfLines: 1,
      };
    },
    iconSize(display: Exclude<ToneLocaleTriggerDisplay, "auto">): number {
      return display === "icon" ? 16 : 14;
    },
    iconTint(display: Exclude<ToneLocaleTriggerDisplay, "auto">): string {
      if (display === "icon") {
        return toneColor(disabled() ? "tone-ink-disabled" : hot() ? "tone-ink" : "tone-ink-secondary");
      }
      return toneColor(disabled() ? "tone-ink-disabled" : "tone-ink-secondary");
    },
    chevronStyle(side: "top" | "bottom"): ViewStyle {
      const rotated = side === "top" ? !open() : open();
      return {
        transform: rotated ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform"),
      };
    },
    /** Monochrome script-glyph keycap (30pt, or 24pt compact). */
    keycapStyle(state: Pick<LocaleTileState, "selected" | "compact">): ViewStyle {
      const m = axis.metrics();
      const compact = !!state.compact;
      const dim = compact ? 24 : 30;
      return {
        width: dim,
        height: dim,
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: compact ? m.radii.sm : m.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(state.selected ? "transparent" : "tone-border"),
        backgroundColor: toneColor(state.selected ? "tone-primary" : "tone-bg-surface"),
        boxShadow: state.selected ? toneFinishes().elevation.bevelPrimary : paperShadow(),
        ...transitionStyle(axis, "background-color, border-color, color, box-shadow", {
          durationMs: TONE_DURATIONS.instant ?? 75,
        }),
      };
    },
    keycapTextStyle(state: Pick<LocaleTileState, "selected">): TextStyle {
      const m = axis.metrics();
      return {
        fontSize: m.text.xs,
        fontWeight: 600,
        color: toneColor(state.selected ? "tone-ink-on-primary" : "tone-ink"),
        letterSpacing: -0.02 * m.text.xs,
        numberOfLines: 1,
        textAlign: "center",
      };
    },
    tileGridStyle(columns: number, compact = false): ViewStyle {
      const cols = Math.max(1, columns);
      return {
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: compact ? 4 : 8,
        alignItems: "stretch",
        width: "100%",
      };
    },
    tileStyle(state: LocaleTileState): ViewStyle {
      const m = axis.metrics();
      const compact = !!state.compact;
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: compact ? 8 : 10,
        width: "100%",
        minWidth: 0,
        minHeight: compact ? 40 : 48,
        paddingHorizontal: compact ? 8 : 10,
        paddingVertical: compact ? 6 : 8,
        borderRadius: m.radii.lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor(state.selected ? "tone-border-strong" : "transparent"),
        backgroundColor: toneColor(state.selected ? "tone-bg-surface" : "transparent"),
        ...(state.selected ? { boxShadow: paperShadow() } : {}),
        ...(state.disabled ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "background-color, border-color, color, box-shadow", {
          durationMs: TONE_DURATIONS.instant ?? 75,
        }),
      };
    },
    tileHoverStyle(state: LocaleTileState): ViewStyle | undefined {
      if (state.disabled || state.selected) return undefined;
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get tileFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    tileTextWrapStyle: { flexGrow: 1, flexShrink: 1, minWidth: 0, alignItems: "flex-start" } as ViewStyle,
    tileLabelStyle(state: { selected: boolean; dir?: "ltr" | "rtl" }): TextStyle {
      const m = axis.metrics();
      return {
        fontSize: m.text.sm,
        fontWeight: state.selected ? 600 : 500,
        color: toneColor(state.selected ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        writingDirection: state.dir ?? "ltr",
      };
    },
    tileSubtitleStyle(dir: "ltr" | "rtl" = "ltr"): TextStyle {
      const m = axis.metrics();
      return {
        fontSize: m.text.xs,
        fontWeight: 400,
        color: toneColor("tone-ink-muted"),
        marginTop: 2,
        numberOfLines: 1,
        writingDirection: dir,
      };
    },
    get tileDotStyle(): ViewStyle {
      return { width: 6, height: 6, borderRadius: 3, backgroundColor: toneColor("tone-primary"), flexShrink: 0 };
    },
    tileEmptyStyle: { gridColumn: "1 / -1", paddingVertical: 24, paddingHorizontal: 12, alignItems: "center" } as ViewStyle,
    tileEmptyTextStyle(): TextStyle {
      const m = axis.metrics();
      return { fontSize: m.text.caption, color: toneColor("tone-ink-muted"), textAlign: "center" };
    },
    /** Solid-first panel card for anchored popovers, overflow menus and compact menus. */
    panelStyle(kind: "popover" | "menu" | "overflow", width?: number): ViewStyle {
      const m = axis.metrics();
      const menu = kind === "menu";
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        borderRadius: menu ? m.radii.lg : m.radii.xl,
        borderCurve: "continuous",
        padding: menu ? 6 : 8,
        gap: menu ? 6 : 8,
        boxShadow: toneFinishes().elevation.shadowPopover,
        ...(menu ? { minWidth: 184 } : {}),
        ...(width !== undefined ? { width } : {}),
      };
    },
    scrollStyle(maxHeight: number): ViewStyle {
      return { maxHeight, width: "100%" };
    },
    panelBodyStyle: { gap: 8, width: "100%" } as ViewStyle,
    dialogBodyStyle: { gap: 12, paddingTop: 4, paddingBottom: 12 } as ViewStyle,
    inlineRootStyle: { width: "100%", gap: 8, padding: 4 } as ViewStyle,

    /** Segmented trigger: quiet trough with a raised active pill. */
    get segmentedRootStyle(): ViewStyle {
      const m = axis.metrics();
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        alignSelf: "flex-start",
        padding: 2,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
      };
    },
    segmentedItemStyle(state: { selected: boolean; disabled?: boolean }): ViewStyle {
      const m = axis.metrics();
      return {
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        height: size() === "md" ? 32 : 28,
        paddingHorizontal: 10,
        borderRadius: m.radii.sm,
        borderCurve: "continuous",
        flexShrink: 0,
        ...(state.disabled ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "color", { durationMs: TONE_DURATIONS.instant ?? 75 }),
      };
    },
    segmentedLabelStyle(state: { selected: boolean; hot?: boolean; dir?: "ltr" | "rtl" }): TextStyle {
      const m = axis.metrics();
      return {
        fontSize: m.text.xs,
        fontWeight: 500,
        color: toneColor(state.selected || state.hot ? "tone-ink" : "tone-ink-muted"),
        lineHeight: m.text.xs,
        numberOfLines: 1,
        writingDirection: state.dir ?? "ltr",
      };
    },
    get segmentedPillStyle(): ViewStyle {
      const m = axis.metrics();
      return {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        borderRadius: m.radii.sm,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        boxShadow: paperShadow(),
        pointerEvents: "none",
      };
    },
    get segmentedContentStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      };
    },
    segmentedMoreStyle(state: { open: boolean }): ViewStyle {
      const m = axis.metrics();
      return {
        width: size() === "md" ? 32 : 28,
        height: size() === "md" ? 32 : 28,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: m.radii.sm,
        borderCurve: "continuous",
        backgroundColor: toneColor(state.open ? "tone-bg-surface" : "transparent"),
        ...transitionStyle(axis, "background-color"),
      };
    },
    get segmentedMoreHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get segmentedFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    moreChevronStyle(openState: boolean): ViewStyle {
      return {
        transform: openState ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform"),
      };
    },

    /** Compact single-column menu row. */
    menuItemStyle(state: { selected: boolean; disabled?: boolean }): ViewStyle {
      const m = axis.metrics();
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        height: 36,
        paddingHorizontal: 8,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        backgroundColor: toneColor(state.selected ? "tone-bg-selected" : "transparent"),
        ...(state.disabled ? { opacity: 0.45 } : {}),
        ...transitionStyle(axis, "background-color", { durationMs: TONE_DURATIONS.instant ?? 75 }),
      };
    },
    get menuItemHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get menuItemActiveStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-active") };
    },
    get menuItemDisabledStyle(): ViewStyle {
      return { opacity: 0.45 };
    },
    menuLabelStyle(state: { selected: boolean; dir?: "ltr" | "rtl" }): TextStyle {
      const m = axis.metrics();
      return {
        flexGrow: 1,
        flexShrink: 1,
        fontSize: m.text.sm,
        fontWeight: state.selected ? 600 : 500,
        color: toneColor(state.selected ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        writingDirection: state.dir ?? "ltr",
      };
    },
    get menuDotStyle(): ViewStyle {
      return { width: 6, height: 6, borderRadius: 3, backgroundColor: toneColor("tone-primary"), flexShrink: 0 };
    },
  };
}
