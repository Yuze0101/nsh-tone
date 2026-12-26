/**
 * Dynamic pill look: `ToneDynamicPill`, Tone UI's Dynamic-Island-style morphing
 * status capsule (catalog "Dynamic Pill" 灵动状态胶囊, registry item `fluid`,
 * source module `fluid.tsx`).
 *
 * A floating glass capsule (floating paper, pill corners; the expanded state
 * morphs to the `xl` 22pt-radius 360pt-wide card) that shows an operational
 * status through a leading 20pt status glyph, a 14pt medium label with heading
 * tracking, an optional inline detail and mono progress percentage, a 2pt
 * hairline progress bar (accent / success / danger), optional queue pager
 * (`1/3` chip plus previous/next 20pt buttons) and an optional trailing
 * action. When it has something to expand — an action, progress or queue, an
 * expanded content node, a detail, or a queue with more than one item — the
 * leading area is a button with a rotating 13pt chevron; expanding reveals a
 * detail panel with the detail and mono percentage, a 2pt progress bar, the
 * expanded content and a task queue list (current item highlighted). Escape
 * collapses the expanded panel.
 *
 * Status glyphs: loading → 14pt accent spinner; success → 16pt (expanded) /
 * 16pt-circle `success-soft` fill with `check` in `success-ink`; error →
 * `danger-soft` circle with `circle-alert` in `danger-ink`; idle → optional
 * custom icon in `text-secondary`, else an 8pt muted dot.
 *
 * Motion: the pill enters/exits from `opacity 0 / scale 0.94 / translateY
 * ∓6pt` (top −6, bottom/inline +6) over the 160ms out curve, reduced fades
 * 120ms, instant cuts; the radius morph transitions over 160ms; expanded
 * width is 360pt; progress scaleX runs over 220ms (`surface`) on the out
 * curve; queue switches use the snappy spring (520/38/0.9). `autoDismissMs`
 * dismisses a collapsed, non-hovered success / idle pill through `onDismiss`.
 */
import { colorScheme, safeArea, type TextStyle, type ViewStyle } from "nsh";
import { toneFinishes } from "../finishes";
import { TONE_DURATIONS, TONE_EASINGS, TONE_SPRINGS, toneSpringTimingFunction, type ToneSpringSpec } from "../motion";
import { focusRing, read, toneColor, toneNum, transitionStyle, useLookAxis, type Live } from "./common";
import { resolveTransitionPanelDirection } from "./transition-panel";

export type ToneDynamicPillStatus = "idle" | "loading" | "success" | "error";
export type ToneDynamicPillPosition = "top" | "bottom" | "inline";
export type DynamicPillPhase = "hidden" | "entering" | "shown" | "exiting";

export interface FluidPillQueueItemView {
  id: string;
  status: ToneDynamicPillStatus;
  label: string;
  detail?: string;
  progress?: number;
}

export interface FluidPillMotionSpec {
  reduced: boolean;
  instant: boolean;
  /** Pill enter/exit duration in milliseconds (0 under instant motion). */
  enterMs: number;
  /** Pill exit duration in milliseconds. */
  exitMs: number;
  /** Progress bar transition in milliseconds. */
  progressMs: number;
  /** Radius transition in milliseconds. */
  radiusMs: number;
}

export interface FluidPillLookOptions {
  position?: Live<ToneDynamicPillPosition | undefined>;
  expanded?: Live<boolean | undefined>;
  locale?: Live<string | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export const DYNAMIC_PILL_EXPANDED_WIDTH = 360;
export const DYNAMIC_PILL_PAD_X = 16;
export const DYNAMIC_PILL_PAD_Y = 10;
export const DYNAMIC_PILL_ROW_GAP = 8;
export const DYNAMIC_PILL_GLYPH = 20;
/** Success / error glyph badge circle: 18pt expanded (Tailwind h-4.5), 16pt compact (h-4). */
export const DYNAMIC_PILL_GLYPH_BADGE = 18;
export const DYNAMIC_PILL_GLYPH_COMPACT = 16;
export const DYNAMIC_PILL_GLYPH_ICON = 11;
export const DYNAMIC_PILL_GLYPH_ICON_COMPACT = 10;
export const DYNAMIC_PILL_GLYPH_ALERT = 12;
export const DYNAMIC_PILL_GLYPH_ALERT_COMPACT = 10;
export const DYNAMIC_PILL_SPINNER = 14;
export const DYNAMIC_PILL_SPINNER_COMPACT = 12;
export const DYNAMIC_PILL_IDLE_DOT = 8;
export const DYNAMIC_PILL_COLLAPSED_RADIUS = 9999;
export const DYNAMIC_PILL_PROGRESS_H = 2;
export const DYNAMIC_PILL_CHEVRON = 13;
export const DYNAMIC_PILL_QUEUE_BTN = 20;
export const DYNAMIC_PILL_QUEUE_ICON = 12;
export const DYNAMIC_PILL_QUEUE_CHIP_PAD_X = 6;
export const DYNAMIC_PILL_QUEUE_CHIP_PAD_Y = 2;
export const DYNAMIC_PILL_QUEUE_DIVIDER_PAD = 6;
export const DYNAMIC_PILL_QUEUE_GAP = 4;
export const DYNAMIC_PILL_PANEL_PAD_X = 16;
export const DYNAMIC_PILL_PANEL_PAD_TOP = 12;
export const DYNAMIC_PILL_PANEL_PAD_BOTTOM = 14;
export const DYNAMIC_PILL_PANEL_GAP = 10;
export const DYNAMIC_PILL_PANEL_ROW_GAP = 6;
export const DYNAMIC_PILL_QUEUE_LIST_MAX_H = 176;
export const DYNAMIC_PILL_QUEUE_ROW_PAD_X = 8;
export const DYNAMIC_PILL_QUEUE_ROW_PAD_Y = 6;
export const DYNAMIC_PILL_QUEUE_ROW_GAP = 8;
export const DYNAMIC_PILL_QUEUE_ROW_GLYPH = 16;
export const DYNAMIC_PILL_QUEUE_HEADER_PT = 10;
export const DYNAMIC_PILL_HEADING_TRACKING = -0.015;
/** Pill enter/exit scale and travel (Tone `scale: 0.94, y: ±6`). */
export const DYNAMIC_PILL_EXIT_SCALE = 0.94;
export const DYNAMIC_PILL_TRAVEL = 6;
export const DYNAMIC_PILL_NARROW_BREAKPOINT = 640;
/** Mitigation thresholds. */
export const DYNAMIC_PILL_MORPH_MS = TONE_DURATIONS.control ?? 160;
export const DYNAMIC_PILL_EXIT_MS = TONE_DURATIONS.micro ?? 110;
export const DYNAMIC_PILL_PROGRESS_MS = TONE_DURATIONS.surface ?? 220;
export const DYNAMIC_PILL_REDUCED_MS = 120;
export const DYNAMIC_PILL_SNAPPY_SPRING: ToneSpringSpec = (() => {
  const s = TONE_SPRINGS.snappy;
  return { stiffness: s?.stiffness ?? 520, damping: s?.damping ?? 38, mass: s?.mass ?? 0.9 };
})();

/** Clamps progress to 0–100 after rounding; non-finite → null. */
export function clampDynamicPillProgress(value: number | undefined): number | null {
  if (value === undefined || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Whether the pill can expand: expanded content, a detail, a progress value or a multi-item queue (Tone's `canExpand`). */
export function canDynamicPillExpand(hasExpandedContent: boolean, hasDetail: boolean, queueLength: number, hasProgress = false): boolean {
  return hasExpandedContent || hasDetail || hasProgress || queueLength > 1;
}

/** Whether the status may auto-dismiss (success or idle). */
export function isDynamicPillDismissibleStatus(status: ToneDynamicPillStatus): boolean {
  return status === "success" || status === "idle";
}

/** Whether an auto-dismiss countdown should run: dismissible status, positive delay, collapsed and not hovered. */
export function shouldDynamicPillAutoDismiss(
  status: ToneDynamicPillStatus,
  autoDismissMs: number | undefined,
  expanded: boolean,
  hovered: boolean,
  dismissed: boolean,
): boolean {
  if (dismissed) return false;
  if (autoDismissMs === undefined || !Number.isFinite(autoDismissMs) || autoDismissMs <= 0) return false;
  if (!isDynamicPillDismissibleStatus(status)) return false;
  return !expanded && !hovered;
}

/** Progress fill token: error → `tone-danger`, success → `tone-success`, otherwise `tone-accent`. */
export function resolveDynamicPillProgressToken(status: ToneDynamicPillStatus): string {
  return status === "error" ? "tone-danger" : status === "success" ? "tone-success" : "tone-accent";
}

/** Resolves the active queue index: controlled id (missing → 0) or unwrapped uncontrolled index. */
export function resolveDynamicPillQueueIndex(
  queueLength: number,
  activeQueueId: string | undefined,
  queueIds: ReadonlyArray<string>,
  uncontrolledIndex: number,
): number {
  if (queueLength <= 0) return -1;
  if (activeQueueId !== undefined) {
    const idx = queueIds.indexOf(activeQueueId);
    return idx >= 0 ? idx : 0;
  }
  return Math.max(0, Math.min(queueLength - 1, uncontrolledIndex));
}

/** Wraps a queue index modulo the queue length (null when the queue is empty). */
export function wrapDynamicPillQueueIndex(index: number, queueLength: number): number | null {
  if (queueLength <= 0) return null;
  return ((index % queueLength) + queueLength) % queueLength;
}

/** Localized copy for the pill's built-in controls. */
export function resolveDynamicPillCopy(locale?: string): {
  expand: string;
  collapse: string;
  previous: string;
  next: string;
  queueTitle: (n: number) => string;
  isZh: boolean;
} {
  const isZh = (locale ?? "en").toLowerCase().startsWith("zh");
  return {
    isZh,
    expand: isZh ? "展开状态详情" : "Expand status details",
    collapse: isZh ? "收起状态详情" : "Collapse status details",
    previous: isZh ? "上一个任务" : "Previous task",
    next: isZh ? "下一个任务" : "Next task",
    queueTitle: (n: number) => (isZh ? `任务队列 (${n})` : `Task Queue (${n})`),
  };
}

/** Motion spec for the pill's enter/exit, progress and radius transitions. */
export function resolveDynamicPillMotion(state: { reduced?: boolean; instant?: boolean } = {}): FluidPillMotionSpec {
  if (state.instant) return { reduced: true, instant: true, enterMs: 0, exitMs: 0, progressMs: 0, radiusMs: 0 };
  if (state.reduced) {
    return {
      reduced: true,
      instant: false,
      enterMs: DYNAMIC_PILL_REDUCED_MS,
      exitMs: DYNAMIC_PILL_REDUCED_MS,
      progressMs: DYNAMIC_PILL_REDUCED_MS,
      radiusMs: DYNAMIC_PILL_REDUCED_MS,
    };
  }
  return {
    reduced: false,
    instant: false,
    enterMs: TONE_DURATIONS.springGentle ?? 370,
    exitMs: DYNAMIC_PILL_EXIT_MS,
    progressMs: DYNAMIC_PILL_PROGRESS_MS,
    radiusMs: DYNAMIC_PILL_MORPH_MS,
  };
}

/** Pill enter/exit transform: translateY +6 (bottom / inline) or −6 (top) with scale 0.94. */
export function resolveDynamicPillTransform(position: ToneDynamicPillPosition): { y: number; scale: number } {
  return { y: position === "top" ? -DYNAMIC_PILL_TRAVEL : DYNAMIC_PILL_TRAVEL, scale: DYNAMIC_PILL_EXIT_SCALE };
}

/** Reactive look for the dynamic pill. */
export function dynamicPillLook(options: FluidPillLookOptions = {}) {
  const axis = useLookAxis();
  const m = () => axis.metrics();
  const state = () => axis.motion.state();
  const position = (): ToneDynamicPillPosition => {
    const p = read(options.position);
    return p === "top" || p === "bottom" || p === "inline" ? p : "inline";
  };
  const expanded = (): boolean => !!read(options.expanded, false);
  const locale = (): string | undefined => read(options.locale);
  const copy = () => resolveDynamicPillCopy(locale());
  const dark = (): boolean => colorScheme() === "dark";
  const rtl = (): boolean => resolveTransitionPanelDirection(locale()) === "rtl";

  return {
    axis,
    get position(): ToneDynamicPillPosition {
      return position();
    },
    get expanded(): boolean {
      return expanded();
    },
    get copy(): ReturnType<typeof resolveDynamicPillCopy> {
      return copy();
    },
    get dark(): boolean {
      return dark();
    },
    /** Pill root: floating paper, width 360 when expanded else shrink-wrapped, radius pill ↔ xl with a border-radius transition. */
    pillStyle(): ViewStyle {
      const metrics = m();
      const exp = expanded();
      return {
        backgroundColor: toneColor("tone-bg-popover"),
        borderWidth: 1,
        borderColor: toneColor(dark() ? "tone-border-strong" : "tone-border"),
        borderCurve: "continuous",
        boxShadow: toneFinishes().elevation.shadowPopover,
        ...(exp ? { width: DYNAMIC_PILL_EXPANDED_WIDTH, maxWidth: "100%", borderRadius: metrics.radii.xl } : { borderRadius: DYNAMIC_PILL_COLLAPSED_RADIUS }),
        ...transitionStyle(axis, "border-radius", { durationMs: DYNAMIC_PILL_MORPH_MS, easing: "out" }),
        ...(read(options.style) ?? {}),
      };
    },
    /** Inner clipped wrapper following the pill's own corner radius (pill when collapsed, xl when expanded). */
    get innerStyle(): ViewStyle {
      return {
        overflow: "hidden",
        borderRadius: expanded() ? m().radii.xl : DYNAMIC_PILL_COLLAPSED_RADIUS,
      };
    },
    /** Row: status glyph, expanding button area, queue pager, action; 16×10pt padding, 8pt gap. */
    get rowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DYNAMIC_PILL_ROW_GAP,
        paddingHorizontal: DYNAMIC_PILL_PAD_X,
        paddingVertical: DYNAMIC_PILL_PAD_Y,
      };
    },
    /** Expanding toggle (fills the remaining space). */
    get toggleStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: DYNAMIC_PILL_ROW_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        overflow: "hidden",
      };
    },
    get toggleFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Status glyph container: 20pt circle. */
    get glyphWrapStyle(): ViewStyle {
      return {
        width: DYNAMIC_PILL_GLYPH,
        height: DYNAMIC_PILL_GLYPH,
        borderRadius: 9999,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    /** Compact queue row glyph container: 16pt. */
    get compactGlyphWrapStyle(): ViewStyle {
      return {
        width: DYNAMIC_PILL_QUEUE_ROW_GLYPH,
        height: DYNAMIC_PILL_QUEUE_ROW_GLYPH,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    /** Success / error glyph badge circle (success-soft in success-ink; danger-soft in danger-ink). */
    glyphBadgeStyle(status: "success" | "error", compact = false): ViewStyle {
      return {
        width: compact ? DYNAMIC_PILL_GLYPH_COMPACT : DYNAMIC_PILL_GLYPH_BADGE,
        height: compact ? DYNAMIC_PILL_GLYPH_COMPACT : DYNAMIC_PILL_GLYPH_BADGE,
        borderRadius: 9999,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor(status === "success" ? "tone-success-soft" : "tone-danger-soft"),
      };
    },
    /** Glyph icon tints. */
    glyphIconTint(status: ToneDynamicPillStatus, compact = false): string {
      void compact;
      if (status === "success") return toneColor("tone-success-ink");
      if (status === "error") return toneColor("tone-danger-ink");
      if (status === "loading") return toneColor("tone-accent-ink");
      return toneColor("tone-ink-secondary");
    },
    /** Idle dot: 8pt muted circle. */
    get idleDotStyle(): ViewStyle {
      return {
        width: DYNAMIC_PILL_IDLE_DOT,
        height: DYNAMIC_PILL_IDLE_DOT,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-ink-muted"),
      };
    },
    /** Idle custom icon slot tint. */
    get idleIconTint(): string {
      return toneColor("tone-ink-secondary");
    },
    /** Label: 14pt medium ink, heading tracking, single line. */
    get labelStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        fontWeight: 500,
        lineHeight: Math.round(size * 1.4),
        letterSpacing: DYNAMIC_PILL_HEADING_TRACKING * size,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    /** Inline detail (collapsed, not narrow): 14pt tabular muted, single line. */
    get detailStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.4),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 1,
        minWidth: 0,
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    /** Inline / expanded mono progress percentage: 14pt mono tabular muted (medium in the panel). */
    percentStyle(strong = false): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.4),
        fontWeight: strong ? 500 : 400,
        color: toneColor(strong ? "tone-ink-secondary" : "tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
    /** Chevron: 13pt faint glyph, pushed to the end; rotates 180° when expanded. */
    get chevronWrapStyle(): ViewStyle {
      return { marginLeft: "auto", flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    chevronStyle(expandedNow: boolean): ViewStyle {
      const spec = resolveDynamicPillMotion(state());
      return {
        transform: expandedNow ? "rotate(180deg)" : "rotate(0deg)",
        transitionProperty: "transform",
        transitionDuration: spec.instant ? 0 : spec.reduced ? DYNAMIC_PILL_REDUCED_MS : (TONE_DURATIONS.springSnappy ?? 240),
        transitionTimingFunction: spec.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("snappy"),
      };
    },
    get chevronTint(): string {
      return toneColor("tone-ink-faint");
    },
    /** Queue pager: row, 4pt gap, left divider 1pt tone-border-subtle with 6pt start padding. */
    get queuePagerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DYNAMIC_PILL_QUEUE_GAP,
        flexShrink: 0,
        borderLeftWidth: 1,
        borderLeftColor: toneColor("tone-border-subtle"),
        paddingLeft: DYNAMIC_PILL_QUEUE_DIVIDER_PAD,
      };
    },
    get queueChipStyle(): ViewStyle {
      return {
        borderRadius: m().radii.sm,
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: DYNAMIC_PILL_QUEUE_CHIP_PAD_X,
        paddingVertical: DYNAMIC_PILL_QUEUE_CHIP_PAD_Y,
      };
    },
    get queueChipTextStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
      };
    },
    queueButtonStyle(hovered: boolean): ViewStyle {
      return {
        width: DYNAMIC_PILL_QUEUE_BTN,
        height: DYNAMIC_PILL_QUEUE_BTN,
        borderRadius: m().radii.sm,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor(hovered ? "tone-bg-hover" : "transparent"),
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    queueButtonTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    /** Trailing action slot. */
    get actionSlotStyle(): ViewStyle {
      return { flexShrink: 0 };
    },
    /** 2pt hairline progress track: tone-border-subtle, full width. */
    get progressTrackStyle(): ViewStyle {
      return {
        height: DYNAMIC_PILL_PROGRESS_H,
        width: "100%",
        overflow: "hidden",
        backgroundColor: toneColor("tone-border-subtle"),
      };
    },
    /** Expanded progress track: rounded pill, same 2pt. */
    get panelProgressTrackStyle(): ViewStyle {
      return {
        height: DYNAMIC_PILL_PROGRESS_H,
        width: "100%",
        overflow: "hidden",
        borderRadius: 9999,
        backgroundColor: toneColor("tone-border-subtle"),
      };
    },
    /** Progress fill: scaleX of the clamped percentage from the start (left, or right in RTL), 220ms out. */
    progressFillStyle(percent: number, status: ToneDynamicPillStatus): ViewStyle {
      const st = state();
      const ratio = clampDynamicPillProgress(percent) ?? 0;
      const factor = ratio / 100;
      return {
        width: "100%",
        height: "100%",
        backgroundColor: toneColor(resolveDynamicPillProgressToken(status)),
        transform: `scaleX(${factor})`,
        transformOrigin: rtl() ? "right center" : "left center",
        ...(st.instant
          ? {}
          : {
              transitionProperty: "transform",
              transitionDuration: poorMotionMs(st.reduced),
              transitionTimingFunction: TONE_EASINGS.out!.css,
            }),
      };
    },
    /** Expanded panel: 1pt top rule, 16 / 12 / 14pt padding, 10pt gaps. */
    get panelStyle(): ViewStyle {
      return {
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingHorizontal: DYNAMIC_PILL_PANEL_PAD_X,
        paddingTop: DYNAMIC_PILL_PANEL_PAD_TOP,
        paddingBottom: DYNAMIC_PILL_PANEL_PAD_BOTTOM,
        gap: DYNAMIC_PILL_PANEL_GAP,
      };
    },
    /** Panel detail/progress row: space-between, 6pt gap. */
    get panelSummaryStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: DYNAMIC_PILL_PANEL_ROW_GAP,
      };
    },
    get panelDetailStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.4),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 1,
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    get panelPercentWrapStyle(): ViewStyle {
      return { marginLeft: "auto", flexShrink: 0 };
    },
    /** Expanded content: 14pt secondary text. */
    get expandedContentStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return { fontSize: size, lineHeight: Math.round(size * 1.45), color: toneColor("tone-ink-secondary") };
    },
    /** Queue section: top rule 1pt tone-border-subtle, 10pt top padding, gap 10pt. */
    get queueSectionStyle(): ViewStyle {
      return {
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingTop: DYNAMIC_PILL_QUEUE_HEADER_PT,
        gap: DYNAMIC_PILL_PANEL_GAP,
      };
    },
    get queueHeaderStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return { fontSize: size, fontWeight: 500, color: toneColor("tone-ink-muted") };
    },
    get queueListStyle(): ViewStyle {
      return { maxHeight: DYNAMIC_PILL_QUEUE_LIST_MAX_H, gap: DYNAMIC_PILL_QUEUE_GAP };
    },
    queueRowStyle(current: boolean, hovered: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: DYNAMIC_PILL_QUEUE_ROW_GAP,
        width: "100%",
        borderRadius: m().radii.md,
        borderWidth: 1,
        borderColor: toneColor(current ? "tone-border" : "transparent"),
        backgroundColor: toneColor(current ? "tone-bg-selected" : hovered ? "tone-bg-hover" : "transparent"),
        paddingHorizontal: DYNAMIC_PILL_QUEUE_ROW_PAD_X,
        paddingVertical: DYNAMIC_PILL_QUEUE_ROW_PAD_Y,
        ...transitionStyle(axis, "background-color, border-color", { durationMs: TONE_DURATIONS.micro ?? 110, easing: "out" }),
      };
    },
    get queueRowFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get queueRowTextStackStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get queueRowLabelStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        fontWeight: 500,
        lineHeight: Math.round(size * 1.35),
        color: toneColor("tone-ink"),
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    get queueRowDetailStyle(): TextStyle {
      const size = m().text.sm ?? 14;
      return {
        fontSize: size,
        lineHeight: Math.round(size * 1.35),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        ...({ numberOfLines: 1 } as object),
      } as TextStyle;
    },
    /** Pill enter/exit motion by phase. */
    pillMotionStyle(phase: DynamicPillPhase): ViewStyle {
      if (phase === "hidden") return { opacity: 0 };
      const st = state();
      const spec = resolveDynamicPillMotion(st);
      if (spec.instant) {
        return { opacity: phase === "exiting" ? 0 : 1, transitionProperty: "opacity", transitionDuration: 0, transitionTimingFunction: "linear" };
      }
      const pos = position();
      const enterTiming = spec.reduced ? TONE_EASINGS.out!.css : toneSpringTimingFunction("gentle");
      const exitTiming = spec.reduced ? TONE_EASINGS.out!.css : TONE_EASINGS.exit!.css;
      const tf = (t: { y: number; scale: number }) => `translateY(${t.y}px) scale(${t.scale})`;
      if (phase === "exiting") {
        const exit = resolveDynamicPillTransform(pos);
        return {
          opacity: 0,
          ...(spec.reduced ? {} : { transform: tf(exit) }),
          transitionProperty: spec.reduced ? "opacity" : "opacity, transform",
          transitionDuration: spec.exitMs,
          transitionTimingFunction: exitTiming,
        };
      }
      if (phase === "entering") {
        const enter = resolveDynamicPillTransform(pos);
        return {
          opacity: 0,
          ...(spec.reduced ? {} : { transform: tf(enter) }),
          transitionProperty: spec.reduced ? "opacity" : "opacity, transform",
          transitionDuration: spec.enterMs,
          transitionTimingFunction: enterTiming,
        };
      }
      return {
        opacity: 1,
        ...(spec.reduced ? {} : { transform: tf({ y: 0, scale: 1 }) }),
        transitionProperty: spec.reduced ? "opacity" : "opacity, transform",
        transitionDuration: spec.enterMs,
        transitionTimingFunction: enterTiming,
      };
    },
    /** Viewport-fixed layer for top / bottom positions (z `tone-z-toast`), 16pt gutters, safe-area inset. */
    get floatingLayerStyle(): ViewStyle {
      const pos = position();
      const insets = safeArea() as { top?: number; bottom?: number } | null | undefined;
      const top = Math.max(14, typeof insets?.top === "number" ? insets.top : 0);
      const bottom = Math.max(16, typeof insets?.bottom === "number" ? insets.bottom : 0);
      return {
        left: 0,
        right: 0,
        ...(pos === "top" ? { top } : { bottom }),
        alignItems: "center",
        paddingHorizontal: 16,
        zIndex: toneNum("tone-z-toast"),
        pointerEvents: "box-none",
      };
    },
    /** Snappy timing function used by the queue pager and chevron. */
    get snappyTiming(): string {
      return toneSpringTimingFunction("snappy");
    },
  };
}

function poorMotionMs(reduced: boolean): number {
  return reduced ? DYNAMIC_PILL_REDUCED_MS : DYNAMIC_PILL_PROGRESS_MS;
}
