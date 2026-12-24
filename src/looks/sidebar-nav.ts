/**
 * Sidebar nav look: Tone's vertical navigation rail with collapsible groups.
 *
 * Groups stack 16pt apart; each group label is 13pt/500 muted above items
 * spaced 2pt apart. Rows are 14pt/500 secondary-ink rows (hover/active ink)
 * in a 10pt-radius surface: collapsed rows are 32pt tall icon squares (touch
 * hit slop widened to 44pt), expanded rows sit at 10/6.5pt padding with a
 * leading icon + truncating label and trailing badge pill + turning chevron.
 * The active fill (`tone-bg-selected`) and hover fill (`tone-bg-hover`) are
 * absolute overlays that travel with an NSH `sharedElement` spring
 * (`SIDEBAR_NAV_SPRING`), mounting in place under reduced/instant motion.
 * Submenu panels indent 16pt, draw a 1pt start border and pad 10pt at the
 * start; sub rows are 13pt/500 secondary-ink rows (active `tone-bg-selected`
 * + ink, hover `tone-bg-hover` + ink), 8/4.5pt padding in the expanded rail
 * and 8/6pt in the collapsed flyout. Badges are 12pt/500 secondary-ink
 * pills on `tone-bg-subtle`; sub badges are plain 13pt muted numbers.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS } from "../motion";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export interface SidebarNavLookOptions {
  /** Icon-only collapsed rail (default `false`). */
  collapsed?: Live<boolean | undefined>;
  /** Right-to-left layout and chevron mirroring. */
  rtl?: Live<boolean | undefined>;
  /** More style on the root scroll landmark (over the look's). */
  style?: Live<ViewStyle | undefined>;
}

export interface SidebarNavRowState {
  collapsed?: boolean;
}

export interface SidebarNavTextState {
  active?: boolean;
  hovered?: boolean;
}

export interface SidebarNavSubRowState extends SidebarNavTextState {
  /** Rendered in the collapsed flyout, with 8/6pt padding. */
  flyout?: boolean;
}

/** Tone's snappy spring for the active/hover overlay travel. */
export const SIDEBAR_NAV_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.9 } as const;

export function sidebarNavLook(options: SidebarNavLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const collapsed = () => !!read(options.collapsed);
  const rtl = () => !!read(options.rtl);
  const collapsedHeight = () => m.controlHMd - 4;
  const rowHeight = () => collapsedHeight();

  return {
    get collapsed(): boolean {
      return collapsed();
    },
    get rtl(): boolean {
      return rtl();
    },
    /** Root scrolling landmark: column, full height of its frame, no gap (groups own the 16pt rhythm). */
    get rootStyle(): ViewStyle {
      return {
        direction: rtl() ? "rtl" : "ltr",
        flexDirection: "column",
        ...(read(options.style) ?? {}),
      };
    },
    /** Groups column: 16pt between groups. */
    get groupsStyle(): ViewStyle {
      return { flexDirection: "column", gap: 16, width: "100%" };
    },
    /** One group: 4pt between its label and its item stack. */
    get groupStyle(): ViewStyle {
      return { flexDirection: "column", gap: 4 };
    },
    /** Group label inset: 10pt start/end, 4pt below. */
    get groupLabelWrapStyle(): ViewStyle {
      return { paddingHorizontal: 10, paddingBottom: 4 };
    },
    /** Group label type: 13pt/500 muted. */
    get groupLabelStyle(): TextStyle {
      return { fontSize: m.text.sm, fontWeight: 500, lineHeight: 18, color: toneColor("tone-ink-muted") };
    },
    /** Items stack: 2pt between rows. */
    get itemsStyle(): ViewStyle {
      return { flexDirection: "column", gap: 2 };
    },
    /** Row button surface: transparent, 10pt radius, relative for the overlay fills. */
    rowStyle(state: SidebarNavRowState = {}): ViewStyle {
      const isCollapsed = state.collapsed ?? collapsed();
      return {
        position: "relative",
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: isCollapsed ? "center" : "space-between",
        gap: isCollapsed ? 0 : 8,
        paddingHorizontal: isCollapsed ? 0 : 10,
        paddingVertical: isCollapsed ? 0 : 6.5,
        height: isCollapsed ? collapsedHeight() : undefined,
        minHeight: isCollapsed ? collapsedHeight() : undefined,
        borderWidth: 0,
        borderRadius: m.radii.md,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "color, background-color"),
      };
    },
    get rowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Touch hit slop: collapsed 32pt rows reach 44pt; expanded rows keep their layout. */
    rowHitSlop(isCollapsed: boolean): number | undefined {
      return isCollapsed ? hitSlopFor(rowHeight(), axis) : undefined;
    },
    /** Whether the active/hover overlays travel with a shared-element spring (full motion only). */
    get overlayMotion(): boolean {
      return !axis.motion.state().reduced;
    },
    /** Active row fill: absolute inset-0, 10pt radius, `tone-bg-selected`. */
    get activeSurfaceStyle(): ViewStyle {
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
    /** Hover row fill: absolute inset-0, 10pt radius, `tone-bg-hover`. */
    get hoverSurfaceStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 0,
        borderRadius: m.radii.md,
        borderCurve: "continuous",
        backgroundColor: toneColor("tone-bg-hover"),
        pointerEvents: "none",
      };
    },
    /** Leading content over the fill: icon + truncating label. */
    get leadingStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        minWidth: 0,
        flexShrink: 1,
      };
    },
    /** Trailing content over the fill: badge + chevron. */
    get trailingStyle(): ViewStyle {
      return {
        position: "relative",
        zIndex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 0,
      };
    },
    /** Icon wrapper: shrink-proof, centered. */
    get iconWrapStyle(): ViewStyle {
      return { alignItems: "center", justifyContent: "center", flexShrink: 0 };
    },
    /** Leading icon size: 14pt. */
    get iconSize(): number {
      return 14;
    },
    /** Leading icon tint: ink when active, muted otherwise. */
    iconTint(active: boolean): string {
      return toneColor(active ? "tone-ink" : "tone-ink-muted");
    },
    /** Row label: 14pt/500, truncating; ink when active or hovered, secondary otherwise. */
    labelStyle(state: SidebarNavTextState = {}): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        lineHeight: 20,
        color: toneColor(state.active || state.hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    /** Badge pill: 6pt radius, `tone-bg-subtle` fill, 6/2pt padding. */
    get badgeStyle(): ViewStyle {
      return {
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
    /** Badge text: 12pt/500 secondary ink, tabular. */
    get badgeTextStyle(): TextStyle {
      return {
        fontSize: m.text.xs,
        fontWeight: 500,
        lineHeight: 16,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Chevron container: 14pt box turning 90° open (-90° mirrored in RTL) on the snappy fallback. */
    chevronStyle(open: boolean): ViewStyle {
      const transform = rtl()
        ? open
          ? "rotate(-90deg) scaleX(-1)"
          : "scaleX(-1)"
        : open
          ? "rotate(90deg)"
          : "rotate(0deg)";
      return {
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transform,
        ...transitionStyle(axis, "transform", {
          durationMs: TONE_DURATIONS.springSnappy ?? 240,
          easing: "springSnappyFallback",
        }),
      };
    },
    /** Chevron tint: faint ink. */
    get chevronTint(): string {
      return toneColor("tone-ink-faint");
    },
    /** Chevron glyph size: 13pt. */
    get chevronSize(): number {
      return 13;
    },
    /** Expanded submenu panel: 16pt start indent, 2pt top, 1pt start border, 10pt start padding, 2pt gap. */
    get subPanelStyle(): ViewStyle {
      return {
        marginStart: 16,
        marginTop: 2,
        flexDirection: "column",
        gap: 2,
        borderStartWidth: 1,
        borderStartColor: toneColor("tone-border"),
        paddingStart: 10,
      };
    },
    /** Collapsed flyout card inset over `popoverLook`: 6pt padding, 2pt gap. */
    get flyoutStyle(): ViewStyle {
      return { padding: 6, gap: 2 };
    },
    /** Flyout header row: 8/4pt padding. */
    get flyoutHeaderWrapStyle(): ViewStyle {
      return { paddingHorizontal: 8, paddingVertical: 4 };
    },
    /** Flyout header: 13pt/600 muted. */
    get flyoutHeaderStyle(): TextStyle {
      return { fontSize: m.text.sm, fontWeight: 600, lineHeight: 20, color: toneColor("tone-ink-muted") };
    },
    /** Sub row: 13pt/500, 8pt radius, active selected fill, hover hover fill. */
    subRowStyle(state: SidebarNavSubRowState = {}): ViewStyle {
      const fill = state.active
        ? toneColor("tone-bg-selected")
        : state.hovered
          ? toneColor("tone-bg-hover")
          : "transparent";
      return {
        position: "relative",
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 8,
        paddingVertical: state.flyout ? 6 : 4.5,
        borderWidth: 0,
        borderRadius: m.radii.md,
        backgroundColor: fill,
        ...transitionStyle(axis, "color, background-color", {
          durationMs: TONE_DURATIONS.micro ?? 110,
          easing: "out",
        }),
      };
    },
    get subRowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Touch hit slop widening a sub row to 44pt; none with a pointer. */
    subRowHitSlop(flyout: boolean): number | undefined {
      return hitSlopFor(flyout ? 30 : 27, axis);
    },
    /** Sub row label: 13pt/500, truncating; ink when active or hovered, secondary otherwise. */
    subLabelStyle(state: SidebarNavTextState = {}): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: 18,
        color: toneColor(state.active || state.hovered ? "tone-ink" : "tone-ink-secondary"),
        numberOfLines: 1,
        flexShrink: 1,
      };
    },
    /** Sub row badge: plain 13pt muted tabular number. */
    get subBadgeStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: 18,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
  };
}
