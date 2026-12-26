/**
 * Agent plan card look: Tone UI's agent task checklist (a rounded `surface`
 * panel with a hairline progress header and a body of status rows plus an
 * optional add-step row).
 *
 * Root: `surface` fill, 1pt `tone-border` edge, `radii.xl` (22) corners,
 * clipped. Header: 16×12pt padding, 10pt vertical gap, 1pt `tone-border`
 * bottom rule; a space-between row holds a 14pt muted `layers` glyph, a 14pt
 * semibold tabular ink title (`Execution Plan` / `执行计划` or the supplied
 * title) and a non-shrinking mono 13pt tabular muted `done / total` count; a
 * 4pt pill hairline track on `muted` fill carries a `tone-primary` fill
 * scaled from the left by the rounded percent. Body: 8pt padding. Step row:
 * 1pt border, `radii.lg` (16) corners, 10×8pt padding, 10pt gap, `subtle`
 * fill and `tone-border` edge while `in_progress`, transparent otherwise,
 * `hover` fill on hover; the bare toggle button holds a 16pt status circle
 * (2pt top margin; `tone-primary` fill + 10pt on-primary check when done,
 * `tone-accent` ring + 12pt accent spinner while running, `tone-border-strong`
 * ring when pending/skipped), a 14pt/500 title (struck through and faint when
 * done or skipped, ink otherwise) with an optional 13pt/500 muted "Running"
 * label and a 14pt muted detail; editable rows show a 20pt ghost trash button
 * (hover-revealed, 44pt touch target) on the trailing edge. Add row (editable
 * with `onAddStep`): 1pt `tone-border-subtle` top rule, `subtle` fill, 12×8pt
 * padding, 8pt gap, a growing `ToneInput` and a sm secondary `ToneButton`
 * with a `plus` glyph.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  hitSlopFor,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";

export type TonePlanStepStatus = "pending" | "in_progress" | "done" | "skipped";

export interface ToneAgentPlanStep {
  id: string;
  title: string;
  detail?: string;
  status: TonePlanStepStatus;
}

export interface ToneAgentPlanCardCopy {
  defaultTitle: string;
  running: string;
  pending: string;
  inProgress: string;
  done: string;
  skipped: string;
  addPlaceholder: string;
  add: string;
  removeStep: string;
}

export interface AgentPlanCardLookOptions {
  style?: Live<ViewStyle | undefined>;
}

/** Header horizontal padding (`px-4`). */
export const AGENT_PLAN_HEADER_PAD_X = 16;
/** Header vertical padding (`py-3`). */
export const AGENT_PLAN_HEADER_PAD_Y = 12;
/** Vertical gap between the header row and the progress hairline (`space-y-2.5`). */
export const AGENT_PLAN_HEADER_GAP = 10;
/** Gap between the header left group and the count (`gap-3`). */
export const AGENT_PLAN_HEADER_ROW_GAP = 12;
/** Gap inside the header left group (`gap-2`). */
export const AGENT_PLAN_HEADER_LEFT_GAP = 8;
/** Header `layers` glyph size (`Layers size={14}`). */
export const AGENT_PLAN_ICON_SIZE = 14;
/** Hairline progress height (`h-1`). */
export const AGENT_PLAN_PROGRESS_HEIGHT = 4;
/** Body padding (`p-2`). */
export const AGENT_PLAN_BODY_PAD = 8;
/** Gap between the toggle button and the remove button (`gap-2.5`). */
export const AGENT_PLAN_STEP_GAP = 10;
/** Step row horizontal padding (`px-2.5`). */
export const AGENT_PLAN_STEP_PAD_X = 10;
/** Step row vertical padding (`py-2`). */
export const AGENT_PLAN_STEP_PAD_Y = 8;
/** Status indicator diameter (`h-4 w-4`). */
export const AGENT_PLAN_INDICATOR_SIZE = 16;
/** Status indicator top margin (`mt-0.5`). */
export const AGENT_PLAN_INDICATOR_MARGIN_TOP = 2;
/** Done check glyph size. */
export const AGENT_PLAN_CHECK_SIZE = 10;
/** Running spinner diameter (ToneSpinner `xs` 12pt). */
export const AGENT_PLAN_SPINNER_SIZE = 12;
/** Gap inside the toggle button (`gap-2.5`). */
export const AGENT_PLAN_INDICATOR_GAP = 10;
/** Gap between title and Running label (`gap-2`). */
export const AGENT_PLAN_TITLE_GAP = 8;
/** Detail top margin (`mt-0.5`). */
export const AGENT_PLAN_DETAIL_GAP = 2;
/** Remove trash glyph size (`Trash2 size={12}`). */
export const AGENT_PLAN_REMOVE_ICON_SIZE = 12;
/** Remove button padding (`p-1`). */
export const AGENT_PLAN_REMOVE_PAD = 4;
/** Add row horizontal padding (`px-3`). */
export const AGENT_PLAN_ADD_PAD_X = 12;
/** Add row vertical padding (`py-2`). */
export const AGENT_PLAN_ADD_PAD_Y = 8;
/** Gap in the add row (`gap-2`). */
export const AGENT_PLAN_ADD_GAP = 8;
/** Add button plus glyph size (`Plus size={13}`). */
export const AGENT_PLAN_PLUS_SIZE = 13;
/** Touch-revealed remove button opacity. */
export const AGENT_PLAN_REMOVE_TOUCH_OPACITY = 0.85;

const AGENT_PLAN_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveAgentPlanCardCopy(locale?: string): ToneAgentPlanCardCopy {
  if (isChineseLocale(locale)) {
    return {
      defaultTitle: "执行计划",
      running: "执行中",
      pending: "待办",
      inProgress: "执行中",
      done: "已完成",
      skipped: "已跳过",
      addPlaceholder: "添加新执行步骤，回车确认...",
      add: "添加",
      removeStep: "移除步骤",
    };
  }
  return {
    defaultTitle: "Execution Plan",
    running: "Running",
    pending: "Pending",
    inProgress: "Running",
    done: "Done",
    skipped: "Skipped",
    addPlaceholder: "Add a plan step and press Enter...",
    add: "Add",
    removeStep: "Remove step",
  };
}

/** Header title: the supplied title when defined, else the localized default. */
export function resolveAgentPlanCardTitle(title: string | undefined, locale?: string): string {
  return title ?? resolveAgentPlanCardCopy(locale).defaultTitle;
}

/** Number of steps whose status is `done`. */
export function agentPlanDoneCount(steps: ReadonlyArray<ToneAgentPlanStep>): number {
  return steps.filter((step) => step.status === "done").length;
}

/** Progress summary: `done`, `total` and rounded percent (`0` when empty). */
export function resolveAgentPlanProgress(
  steps: ReadonlyArray<ToneAgentPlanStep>,
): { done: number; total: number; pct: number } {
  const total = steps.length;
  const done = agentPlanDoneCount(steps);
  return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
}

/** `done / total` progress label (`3 / 5`). */
export function formatAgentPlanProgress(done: number, total: number): string {
  return `${done} / ${total}`;
}

/** Whether a status strikes its title through (`done` or `skipped`). */
export function isAgentPlanStepStruck(status: TonePlanStepStatus): boolean {
  return status === "done" || status === "skipped";
}

/** Spoken status word for a step (`Done` / `Running` / `Pending` / `Skipped`). */
export function resolveAgentPlanStepStatusLabel(status: TonePlanStepStatus, locale?: string): string {
  const copy = resolveAgentPlanCardCopy(locale);
  switch (status) {
    case "done":
      return copy.done;
    case "in_progress":
      return copy.inProgress;
    case "skipped":
      return copy.skipped;
    default:
      return copy.pending;
  }
}

/** Accessible label for a step toggle: `${status}: ${title}` plus ` — ${detail}`. */
export function resolveAgentPlanStepLabel(step: ToneAgentPlanStep, locale?: string): string {
  const status = resolveAgentPlanStepStatusLabel(step.status, locale);
  const detail = step.detail ? ` — ${step.detail}` : "";
  return `${status}: ${step.title}${detail}`;
}

/** Reactive agent plan card look. */
export function agentPlanCardLook(options: AgentPlanCardLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const surfaceDur = TONE_DURATIONS.surface ?? 220;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const radii = () => m().radii;

  return {
    get rootStyle(): ViewStyle {
      return {
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        overflow: "hidden",
        ...extra(),
      };
    },
    get headerStyle(): ViewStyle {
      return {
        paddingHorizontal: AGENT_PLAN_HEADER_PAD_X,
        paddingVertical: AGENT_PLAN_HEADER_PAD_Y,
        gap: AGENT_PLAN_HEADER_GAP,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border"),
      };
    },
    get headerRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: AGENT_PLAN_HEADER_ROW_GAP,
        minWidth: 0,
      };
    },
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_PLAN_HEADER_LEFT_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get layersIconWrapStyle(): ViewStyle {
      return {
        width: AGENT_PLAN_ICON_SIZE,
        height: AGENT_PLAN_ICON_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get layersIconTint(): string {
      return toneColor("tone-ink-muted");
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 600,
        color: toneColor("tone-ink"),
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get countStyle(): TextStyle {
      return {
        fontFamily: AGENT_PLAN_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
        flexShrink: 0,
      };
    },
    get trackStyle(): ViewStyle {
      return {
        width: "100%",
        height: AGENT_PLAN_PROGRESS_HEIGHT,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-bg-muted"),
        overflow: "hidden",
      };
    },
    /** Hairline fill scaled from the left by the rounded percent (0–100). */
    fillStyle(pct: number): ViewStyle {
      const ratio = Math.max(0, Math.min(1, pct / 100));
      return {
        width: "100%",
        height: AGENT_PLAN_PROGRESS_HEIGHT,
        borderRadius: 9999,
        backgroundColor: toneColor("tone-primary"),
        transform: `scaleX(${ratio})`,
        transformOrigin: "left center",
        ...transitionStyle(axis, "transform", { durationMs: surfaceDur }),
      };
    },
    get bodyStyle(): ViewStyle {
      return { padding: AGENT_PLAN_BODY_PAD };
    },
    stepRowStyle(status: TonePlanStepStatus, hovered: boolean = false): ViewStyle {
      const running = status === "in_progress";
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: AGENT_PLAN_STEP_GAP,
        borderRadius: radii().lg,
        borderWidth: 1,
        paddingHorizontal: AGENT_PLAN_STEP_PAD_X,
        paddingVertical: AGENT_PLAN_STEP_PAD_Y,
        backgroundColor: hovered
          ? toneColor("tone-bg-hover")
          : running
            ? toneColor("tone-bg-subtle")
            : toneColor("transparent"),
        borderColor: running ? toneColor("tone-border") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color, border-color", { durationMs: micro }),
      };
    },
    get stepHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    /** Bare toggle button holding indicator, title row and detail. */
    get stepToggleStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: AGENT_PLAN_INDICATOR_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
        backgroundColor: "transparent",
        padding: 0,
      };
    },
    get stepToggleFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** 16pt status circle: primary fill when done, accent ring while running, border-strong otherwise. */
    indicatorWrapStyle(status: TonePlanStepStatus): ViewStyle {
      const done = status === "done";
      const running = status === "in_progress";
      return {
        width: AGENT_PLAN_INDICATOR_SIZE,
        height: AGENT_PLAN_INDICATOR_SIZE,
        marginTop: AGENT_PLAN_INDICATOR_MARGIN_TOP,
        borderRadius: AGENT_PLAN_INDICATOR_SIZE / 2,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        borderColor: done
          ? toneColor("tone-primary")
          : running
            ? toneColor("tone-accent")
            : toneColor("tone-border-strong"),
        backgroundColor: done ? toneColor("tone-primary") : toneColor("transparent"),
        ...transitionStyle(axis, "border-color, background-color", { durationMs: micro }),
      };
    },
    get indicatorCheckTint(): string {
      return toneColor("tone-ink-on-primary");
    },
    get spinnerStyle(): ViewStyle {
      return { alignSelf: "center" };
    },
    get stepTextWrapStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get stepTitleRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: AGENT_PLAN_TITLE_GAP,
        minWidth: 0,
      };
    },
    stepTitleStyle(status: TonePlanStepStatus): TextStyle {
      const struck = isAgentPlanStepStruck(status);
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        fontWeight: 500,
        color: toneColor(struck ? "tone-ink-faint" : "tone-ink"),
        textDecorationLine: struck ? "line-through" : "none",
        ...transitionStyle(axis, "color", { durationMs: micro }),
      };
    },
    /** "Running" / "执行中" label beside an in-progress title. */
    get runningLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-ink-muted"),
      };
    },
    get stepDetailStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        marginTop: AGENT_PLAN_DETAIL_GAP,
        color: toneColor("tone-ink-muted"),
      };
    },
    removeButtonStyle(revealed: boolean, hovered: boolean): ViewStyle {
      const opacity = revealed ? 1 : axis.pointer ? 0 : AGENT_PLAN_REMOVE_TOUCH_OPACITY;
      return {
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        borderRadius: radii().sm,
        padding: AGENT_PLAN_REMOVE_PAD,
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        opacity,
        ...transitionStyle(axis, "background-color, opacity", { durationMs: micro }),
      };
    },
    get removeButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get removeButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing(), opacity: 1 };
    },
    removeIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-faint");
    },
    /** 20pt trash button grows to a 44pt touch target on touch pointers. */
    get removeHitSlop(): number | undefined {
      return hitSlopFor(AGENT_PLAN_REMOVE_ICON_SIZE + AGENT_PLAN_REMOVE_PAD * 2, axis);
    },
    get addRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: AGENT_PLAN_ADD_GAP,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: AGENT_PLAN_ADD_PAD_X,
        paddingVertical: AGENT_PLAN_ADD_PAD_Y,
      };
    },
    get addInputWrapperStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
