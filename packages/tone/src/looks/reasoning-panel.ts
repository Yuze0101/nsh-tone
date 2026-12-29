/**
 * Reasoning panel look: Tone UI's collapsible AI reasoning disclosure on NSH
 * Views, `nsh/base` Button/Collapsible, ToneSpinner and ToneIcon.
 *
 * `variant: "card"` (default) renders a full-width card (22pt radius, 1pt
 * `tone-border` edge, `tone-bg-surface` fill). `variant: "plain"` drops the
 * card frame, surface fill, top divider and inner rail so the reasoning reads
 * inline with the surrounding thread.
 *
 * Header: full-width row button
 * (space-between, gap 12, 14/10pt padding, transparent fill, focus ring, 44pt
 * touch min-height) with a 14pt muted spinner while thinking or a 14pt muted
 * check when done, a single-line truncated 14pt/500 tabular label (muted and
 * pulsing while thinking, secondary when done) and a 14pt faint chevron
 * rotating 180° while open.
 *
 * Revealed body: 360pt max-height vertical scroll, 16/12pt padding; the card
 * variant adds a 1pt `tone-border-subtle` top edge and an inner 2pt
 * `tone-border` start rule with 14pt start padding and 8pt gaps. Steps are a
 * 6pt-gap list of rows (`01.` tabular faint index, 14pt muted relaxed-leading
 * text); optional content uses the same 14pt muted relaxed-leading text.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";

/** Lifecycle status of the reasoning run. */
export type ToneReasoningPanelStatus = "thinking" | "done";

/** Auto open/close action caused by a status transition (uncontrolled only). */
export type ToneReasoningPanelAutoTransition = "open" | "close" | "none";

/** Localized header copy (Tone's English and Chinese default labels). */
export interface ToneReasoningPanelCopy {
  /** Thinking label before the separator ("Reasoning" / "深度推理中"). */
  thinkingPrefix: string;
  /** Separator between the thinking prefix and the seconds value (" · "). */
  thinkingSeparator: string;
  /** Seconds suffix while thinking ("s"). */
  thinkingSuffix: string;
  /** Done label before the joiner ("Thought for" / "已思考"). */
  donePrefix: string;
  /** Joiner between the done prefix and the seconds value (" "). */
  doneSeparator: string;
  /** Seconds suffix once done ("s" / " 秒"). */
  doneSuffix: string;
}

/** Surface treatment of the reasoning panel. */
export type ToneReasoningPanelVariant = "card" | "plain";

/** Reactively-read options for `reasoningPanelLook`. */
export interface ReasoningPanelLookOptions {
  /** `"card"` (default) for the framed card, `"plain"` for a borderless inline disclosure. */
  variant?: Live<ToneReasoningPanelVariant | undefined>;
  /** Extra root style merged over the column. */
  style?: Live<ViewStyle | undefined>;
}

/** Normalizes the variant (unknown values fall back to `"card"`). */
export function resolveReasoningPanelVariant(variant?: string | null): ToneReasoningPanelVariant {
  return variant === "plain" ? "plain" : "card";
}

export const REASONING_PANEL_MAX_HEIGHT = 360;
/** Delay before an uncontrolled panel auto-collapses when `thinking` → `done`. */
export const REASONING_PANEL_CLOSE_DELAY_MS = 240;
/** Interval at which the live elapsed seconds tick while thinking. */
export const REASONING_PANEL_TICK_MS = 100;
/** Lower bound of the live elapsed seconds (`Math.max(0.1, …)`). */
export const REASONING_PANEL_MIN_ELAPSED = 0.1;
export const REASONING_PANEL_HEADER_PAD_X = 14;
export const REASONING_PANEL_HEADER_PAD_Y = 10;
export const REASONING_PANEL_PLAIN_HEADER_PAD_X = 0;
export const REASONING_PANEL_PLAIN_HEADER_PAD_Y = 6;
export const REASONING_PANEL_HEADER_GAP = 12;
export const REASONING_PANEL_HEADER_ICON_GAP = 8;
export const REASONING_PANEL_BODY_PAD_X = 16;
export const REASONING_PANEL_BODY_PAD_Y = 12;
export const REASONING_PANEL_RAIL_GAP = 8;
export const REASONING_PANEL_RAIL_RULE = 2;
export const REASONING_PANEL_RAIL_INDENT = 14;
export const REASONING_PANEL_STEP_GAP = 6;
export const REASONING_PANEL_STEP_NUMBER_GAP = 6;
export const REASONING_PANEL_TOUCH_TARGET = 44;
export const REASONING_PANEL_CAPTION_LEADING = 1.5;
export const REASONING_PANEL_RELAXED_LEADING = 1.625;

/** Normalizes the status (`thinking` or `done`; anything else falls back to `done`). */
export function resolveReasoningPanelStatus(status?: string | null): ToneReasoningPanelStatus {
  return status === "thinking" ? "thinking" : "done";
}

/** Normalizes the base duration: non-finite/negative → 0. */
export function resolveReasoningPanelDuration(durationSec?: number | null): number {
  return typeof durationSec === "number" && Number.isFinite(durationSec)
    ? Math.max(0, durationSec)
    : 0;
}

/** Formats elapsed seconds with one decimal (Tone's `toFixed(1)`). */
export function formatReasoningSeconds(seconds: number): string {
  return resolveReasoningPanelDuration(seconds).toFixed(1);
}

/**
 * Whether a locale is Chinese. Tone checks exact `zh`/`zh-tw`; NSH treats any
 * `zh*` tag as Chinese (documented deviation).
 */
export function isReasoningPanelZh(locale?: string | null): boolean {
  return isChineseLocale(locale ?? undefined);
}

/** Localized header copy: English default, Chinese for `zh*`. */
export function resolveReasoningPanelCopy(locale?: string | null): ToneReasoningPanelCopy {
  return isReasoningPanelZh(locale)
    ? {
        thinkingPrefix: "深度推理中",
        thinkingSeparator: " · ",
        thinkingSuffix: "s",
        donePrefix: "已思考",
        doneSeparator: " ",
        doneSuffix: " 秒",
      }
    : {
        thinkingPrefix: "Reasoning",
        thinkingSeparator: " · ",
        thinkingSuffix: "s",
        donePrefix: "Thought for",
        doneSeparator: " ",
        doneSuffix: "s",
      };
}

/** Formats the default elapsed header label for the status and seconds value. */
export function formatReasoningHeaderLabel(
  status: ToneReasoningPanelStatus | string | null | undefined,
  seconds: number,
  locale?: string | null,
): string {
  const copy = resolveReasoningPanelCopy(locale);
  const value = formatReasoningSeconds(seconds);
  if (resolveReasoningPanelStatus(status) === "thinking") {
    return `${copy.thinkingPrefix}${copy.thinkingSeparator}${value}${copy.thinkingSuffix}`;
  }
  return `${copy.donePrefix}${copy.doneSeparator}${value}${copy.doneSuffix}`;
}

/**
 * Resolves the visible header title: an explicit `title` (including `""`)
 * wins; otherwise the localized elapsed label.
 */
export function resolveReasoningPanelTitle(
  title: string | undefined,
  status: ToneReasoningPanelStatus | string | null | undefined,
  seconds: number,
  locale?: string | null,
): string {
  return title !== undefined ? title : formatReasoningHeaderLabel(status, seconds, locale);
}

/** Initial uncontrolled open state: `defaultOpen`, else open while thinking. */
export function resolveReasoningPanelInitialOpen(
  defaultOpen?: boolean,
  status?: string | null,
): boolean {
  return defaultOpen !== undefined ? defaultOpen : resolveReasoningPanelStatus(status) === "thinking";
}

/** Controlled `open` wins over the internal uncontrolled state. */
export function resolveReasoningPanelOpen(
  controlledOpen: boolean | undefined,
  internalOpen: boolean,
): boolean {
  return controlledOpen !== undefined ? controlledOpen : internalOpen;
}

/**
 * Auto open/close caused by a status change: entering `thinking` opens,
 * `thinking` → `done` schedules the delayed close, anything else is `none`.
 */
export function resolveReasoningPanelAutoTransition(
  prevStatus?: string | null,
  nextStatus?: string | null,
): ToneReasoningPanelAutoTransition {
  const prev = resolveReasoningPanelStatus(prevStatus);
  const next = resolveReasoningPanelStatus(nextStatus);
  if (next === "thinking" && prev !== "thinking") return "open";
  if (next === "done" && prev === "thinking") return "close";
  return "none";
}

/** Timer start timestamp for a run already elapsed by `durationSec`. */
export function reasoningStartMs(nowMs: number, durationSec?: number | null): number {
  return nowMs - resolveReasoningPanelDuration(durationSec) * 1000;
}

/** Live elapsed seconds from the timer start, floored at 0.1s. */
export function reasoningElapsedAt(startMs: number, nowMs: number): number {
  const elapsed = (nowMs - startMs) / 1000;
  return Number.isFinite(elapsed)
    ? Math.max(REASONING_PANEL_MIN_ELAPSED, elapsed)
    : REASONING_PANEL_MIN_ELAPSED;
}

/** Whether the steps list renders (non-empty array). */
export function reasoningHasSteps(steps?: ReadonlyArray<string> | null): boolean {
  return Array.isArray(steps) && steps.length > 0;
}

/** Whether the extra content slot renders (Tone's truthy `content && …` check). */
export function reasoningHasContent(content?: unknown): boolean {
  return Boolean(content);
}

/** Two-digit step index label (`01.`, `02.`, …). */
export function reasoningStepNumber(index: number): string {
  return `${String(index + 1).padStart(2, "0")}.`;
}

export function reasoningPanelLook(options: ReasoningPanelLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const plain = () => resolveReasoningPanelVariant(read(options.variant)) === "plain";
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const caption = () => m().text.caption ?? 14;
  const medium = () => m().weights.medium ?? 500;
  const radii = () => m().radii;
  const relaxedLine = () => Math.round(caption() * REASONING_PANEL_RELAXED_LEADING);

  return {
    /** Root column: card frame by default, transparent inline column when plain. */
    get rootStyle(): ViewStyle {
      if (plain()) {
        return {
          width: "100%",
          flexDirection: "column",
          minWidth: 0,
          backgroundColor: "transparent",
          ...extra(),
        };
      }
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        ...extra(),
      };
    },
    /** Header row button: space-between, 12pt gap, 14/10pt (12/6pt plain) padding, 44pt touch height. */
    get headerStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: REASONING_PANEL_HEADER_GAP,
        paddingHorizontal: plain() ? REASONING_PANEL_PLAIN_HEADER_PAD_X : REASONING_PANEL_HEADER_PAD_X,
        paddingVertical: plain() ? REASONING_PANEL_PLAIN_HEADER_PAD_Y : REASONING_PANEL_HEADER_PAD_Y,
        backgroundColor: "transparent",
        ...(axis.pointer ? {} : { minHeight: REASONING_PANEL_TOUCH_TARGET }),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get headerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Left group: status glyph + label, 8pt gap, shrinks inside the header. */
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: REASONING_PANEL_HEADER_ICON_GAP,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Non-shrinking 14pt status glyph box (spinner wrap or check icon). */
    get statusIconStyle(): ViewStyle {
      return {
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    /** Header label: 14pt/500, 21pt line, tabular, single-line ellipsis; muted thinking / secondary done. */
    headerLabelStyle(status?: ToneReasoningPanelStatus | string | null): TextStyle {
      const thinking = resolveReasoningPanelStatus(status) === "thinking";
      return {
        fontSize: caption(),
        fontWeight: medium(),
        lineHeight: Math.round(caption() * REASONING_PANEL_CAPTION_LEADING),
        color: toneColor(thinking ? "tone-ink-muted" : "tone-ink-secondary"),
        fontVariant: ["tabular-nums"],
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Chevron wrapper: rotates 180° while open over micro motion. */
    chevronStyle(open: boolean): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    /** Revealed panel wrapper: card adds a 1pt subtle top edge. */
    get panelStyle(): ViewStyle {
      return plain()
        ? { minWidth: 0 }
        : {
            minWidth: 0,
            borderTopWidth: 1,
            borderTopColor: toneColor("tone-border-subtle"),
          };
    },
    /** Vertical scroll region capped at 360pt. */
    get scrollStyle(): ViewStyle {
      return {
        width: "100%",
        maxHeight: REASONING_PANEL_MAX_HEIGHT,
      };
    },
    /** Body padding: 16/12pt in the card, flush inline when plain. */
    get bodyStyle(): ViewStyle {
      return plain()
        ? { minWidth: 0 }
        : {
            minWidth: 0,
            paddingHorizontal: REASONING_PANEL_BODY_PAD_X,
            paddingVertical: REASONING_PANEL_BODY_PAD_Y,
          };
    },
    /** Inner rail: 2pt start rule and 14pt indent in the card; flush column when plain. */
    get railStyle(): ViewStyle {
      return plain()
        ? {
            flexDirection: "column",
            gap: REASONING_PANEL_RAIL_GAP,
            minWidth: 0,
          }
        : {
            flexDirection: "column",
            gap: REASONING_PANEL_RAIL_GAP,
            borderStartWidth: REASONING_PANEL_RAIL_RULE,
            borderStartColor: toneColor("tone-border"),
            paddingStart: REASONING_PANEL_RAIL_INDENT,
            minWidth: 0,
          };
    },
    /** Ordered steps column: 6pt gaps. */
    get stepsStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: REASONING_PANEL_STEP_GAP,
        minWidth: 0,
      };
    },
    /** One step row: baseline-aligned index and text. */
    get stepRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "baseline",
        minWidth: 0,
      };
    },
    /** Step index: 14pt tabular faint, relaxed leading, 6pt end margin. */
    get stepNumberStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: relaxedLine(),
        color: toneColor("tone-ink-faint"),
        fontVariant: ["tabular-nums"],
        marginEnd: REASONING_PANEL_STEP_NUMBER_GAP,
        flexShrink: 0,
      };
    },
    /** Step text: 14pt muted, relaxed leading. */
    get stepTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: relaxedLine(),
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Custom JSX content slot: full-width column. */
    get contentStyle(): ViewStyle {
      return {
        flexDirection: "column",
        minWidth: 0,
      };
    },
    /** String content slot: 14pt muted, relaxed leading. */
    get contentTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: relaxedLine(),
        color: toneColor("tone-ink-muted"),
        minWidth: 0,
      };
    },
    /** Icon tints (read reactively on every render). */
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
  };
}
