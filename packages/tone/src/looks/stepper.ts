/**
 * Stepper look: Tone's multi-step workflow indicator.
 *
 * Horizontal rows scroll in a hidden-scrollbar `Scroll` (padding 6, wrappers
 * flex-grow between crumbs) and vertical rows stack with an absolute 1.5pt
 * rail at the start. Badges are 24pt circles: done = primary fill +
 * ink-on-primary check, active = surface + primary edge + 3pt
 * `tone-bg-selected` ring (scaled 1.05 unless motion is reduced), error =
 * `tone-danger-soft` + danger edge + danger ink alert, pending = surface +
 * strong edge + muted index. Labels are 14pt/500 (error danger ink,
 * active/done ink, pending secondary; clickable hover rises to ink), meta is
 * 13pt tabular muted, descriptions 14pt muted (line height 22 vertical /
 * 19 horizontal). Connectors are 1.5pt pill rails on `tone-border` with a
 * fill that scales from the start (done 1 primary, error 0.5 danger, otherwise
 * 0) over the 300ms drawer curve (instant under reduced motion).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { TONE_DURATIONS, TONE_EASINGS } from "../motion";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";

export type ToneStepperOrientation = "horizontal" | "vertical";
export type ToneStepperStepStatus = "pending" | "active" | "done" | "error";

export interface StepperLookOptions {
  orientation?: Live<ToneStepperOrientation | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export interface StepperStepState {
  status: ToneStepperStepStatus;
  disabled?: boolean;
  clickable?: boolean;
  hovered?: boolean;
}

function activeRingShadow(): string {
  return `0 0 0 3px ${toneColor("tone-bg-selected")}`;
}

export function stepperLook(options: StepperLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const orientation = () => (read(options.orientation) ?? "horizontal") as ToneStepperOrientation;
  const horizontal = () => orientation() === "horizontal";
  const motionReduced = () => {
    const state = axis.motion.state();
    return state.reduced || state.instant;
  };

  return {
    get orientation(): ToneStepperOrientation {
      return orientation();
    },
    /** Root landmark: full-width horizontal scroll host, or a vertical column. */
    get rootStyle(): ViewStyle {
      return horizontal()
        ? { width: "100%", maxWidth: "100%", ...(read(options.style) ?? {}) }
        : { flexDirection: "column", ...(read(options.style) ?? {}) };
    },
    /** Horizontal scroll content row: padded 6pt, at least the viewport width so rails stretch. */
    get rowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        padding: 6,
        minWidth: "100%",
      };
    },
    /** Per-step wrapper: grows on horizontal rows (except the last); relative and padded on vertical rows. */
    itemWrapStyle(isLast: boolean): ViewStyle {
      if (horizontal()) {
        return {
          flexDirection: "row",
          alignItems: "flex-start",
          minWidth: 0,
          flexGrow: isLast ? 0 : 1,
          flexShrink: 1,
        };
      }
      return {
        position: "relative",
        flexDirection: "row",
        paddingBottom: isLast ? 0 : 20,
      };
    },
    /** Step button surface: transparent, row, start alignment; 45% when the step is disabled. */
    stepStyle(state: StepperStepState): ViewStyle {
      const base: ViewStyle = {
        flexDirection: "row",
        alignItems: "flex-start",
        borderRadius: m.radii.md,
        borderWidth: 0,
        paddingHorizontal: 0,
        paddingVertical: 0,
        backgroundColor: "transparent",
        ...(state.disabled ? { opacity: 0.45 } : {}),
      };
      if (horizontal()) {
        return { ...base, gap: 8, maxWidth: 200, flexShrink: 0 };
      }
      return { ...base, gap: 12, flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get stepFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Touch hit slop widening the 24pt badge row to 44pt; none with a pointer. */
    get hitSlop(): number | undefined {
      return hitSlopFor(24, axis);
    },
    /** 24pt circular status badge. */
    badgeStyle(status: ToneStepperStepStatus): ViewStyle {
      const base: ViewStyle = {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        ...transitionStyle(axis, "background-color, border-color, color"),
      };
      switch (status) {
        case "done":
          return {
            ...base,
            backgroundColor: toneColor("tone-primary"),
            borderColor: toneColor("tone-primary"),
          };
        case "active":
          return {
            ...base,
            backgroundColor: toneColor("tone-bg-surface"),
            borderColor: toneColor("tone-primary"),
            boxShadow: activeRingShadow(),
            ...(motionReduced() ? {} : { transform: "scale(1.05)" }),
          };
        case "error":
          return {
            ...base,
            backgroundColor: toneColor("tone-danger-soft"),
            borderColor: toneColor("tone-danger"),
          };
        case "pending":
        default:
          return {
            ...base,
            backgroundColor: toneColor("tone-bg-surface"),
            borderColor: toneColor("tone-border-strong"),
          };
      }
    },
    badgeTextStyle(status: ToneStepperStepStatus): TextStyle {
      return {
        fontSize: m.text.xs,
        fontWeight: 600,
        fontVariant: ["tabular-nums"],
        color:
          status === "done"
            ? toneColor("tone-ink-on-primary")
            : status === "error"
              ? toneColor("tone-danger-ink")
              : status === "active"
                ? toneColor("tone-ink")
                : toneColor("tone-ink-muted"),
      };
    },
    badgeIconSize: 12,
    badgeIconTint(status: ToneStepperStepStatus): string {
      return status === "done" ? toneColor("tone-ink-on-primary") : toneColor("tone-danger-ink");
    },
    /** Text column beside the badge. */
    textColumnStyle(): ViewStyle {
      return horizontal()
        ? { minWidth: 0, flexShrink: 1, paddingTop: 2 }
        : { flexGrow: 1, flexShrink: 1, minWidth: 0, paddingTop: 2 };
    },
    /** Label + meta header row. */
    headerStyle(): ViewStyle {
      return horizontal()
        ? { flexDirection: "row", alignItems: "baseline", gap: 6 }
        : { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8 };
    },
    /** Step label: 14pt/500; active/done ink, pending secondary, error danger ink; clickable hover ink. */
    labelStyle(state: StepperStepState): TextStyle {
      const color =
        state.clickable && state.hovered
          ? toneColor("tone-ink")
          : state.status === "error"
            ? toneColor("tone-danger-ink")
            : state.status === "active" || state.status === "done"
              ? toneColor("tone-ink")
              : toneColor("tone-ink-secondary");
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        color,
        ...transitionStyle(axis, "color"),
        ...(horizontal() ? { maxWidth: 160, numberOfLines: 1 } : {}),
      };
    },
    /** Trailing meta note: 13pt tabular muted. */
    get metaStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
    /** Description wrapper: 2pt above on horizontal rows, 4pt on vertical rows. */
    descriptionWrapStyle(): ViewStyle {
      return { marginTop: horizontal() ? 2 : 4 };
    },
    /** Description copy: 14pt muted, snappy line height horizontal / relaxed vertical. */
    get descriptionTextStyle(): TextStyle {
      return {
        fontSize: m.text.caption,
        color: toneColor("tone-ink-muted"),
        lineHeight: horizontal() ? 19 : 22,
      };
    },
    /** Connector track: flex rail between horizontal steps, absolute rail between vertical ones. */
    connectorTrackStyle(): ViewStyle {
      if (horizontal()) {
        return {
          flexGrow: 1,
          flexShrink: 1,
          minWidth: 20,
          height: 1.5,
          marginHorizontal: 10,
          marginTop: 12,
          borderRadius: 9999,
          backgroundColor: toneColor("tone-border"),
          overflow: "hidden",
        };
      }
      return {
        position: "absolute",
        left: 11,
        top: 28,
        bottom: 6,
        width: 1.5,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-border"),
        overflow: "hidden",
      };
    },
    /** Connector fill: scales from the start (done 1 primary, error 0.5 danger, else 0). */
    connectorFillStyle(status: ToneStepperStepStatus): ViewStyle {
      const scale = status === "done" ? 1 : status === "error" ? 0.5 : 0;
      const reduce = motionReduced();
      return {
        width: "100%",
        height: "100%",
        borderRadius: 9999,
        backgroundColor: status === "error" ? toneColor("tone-danger") : toneColor("tone-primary"),
        transform: horizontal() ? `scaleX(${scale})` : `scaleY(${scale})`,
        transformOrigin: horizontal() ? "left center" : "center top",
        transitionProperty: "transform",
        transitionDuration: reduce ? 0 : (TONE_DURATIONS.sheet ?? 300),
        transitionTimingFunction: TONE_EASINGS.drawer?.css ?? "linear",
      };
    },
  };
}
