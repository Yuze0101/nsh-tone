/**
 * Tool trace look: Tone's collapsible agent tool-call trace on NSH Views,
 * `nsh/base` Button/Collapsible, ToneSpinner, ToneIcon and ToneCodeBlock.
 *
 * Root: full-width column at caption (14pt) size. Trigger: full-width row
 * button (space-between, gap 8, 10pt radius, 6/4pt padding, transparent fill,
 * hover `tone-bg-hover`, focus ring, 44pt touch min-height) with a 13pt muted
 * terminal glyph, a 14pt/500 secondary summary (or a pulsing running label),
 * and a 14pt muted chevron rotating 180° when open over 110ms.
 *
 * Steps panel: start-indented 8pt with a 1pt `tone-border` start rule (16pt
 * start padding, 4pt top margin, 8pt gaps). Each step is a 6pt-gap column:
 * a 14×14 status box (running ToneSpinner xs muted; pending clock 12 faint;
 * cancelled Canvas slash 12 muted; error circle-alert 13 danger-ink; done
 * check 13 success-ink), mono 13pt/500 muted tool name, single-line truncated
 * 13pt label (muted when pending/cancelled, secondary otherwise, or a pulsing
 * shimmer while running), optional tabular 13pt muted duration and a 12pt
 * faint chevron. Steps with input/output are full-width row buttons (space
 * between, gap 8, 6pt radius, 4/2pt padding, hover `tone-bg-hover`, focus
 * ring); plain rows have no padding.
 *
 * IO panel (revealed): 6pt-gap column, 10pt radius, 1pt `tone-border-subtle`,
 * `tone-bg-subtle`, 8pt padding; block labels 12pt/500 muted (4pt bottom
 * margin) over a max-160pt `tone-bg-surface` 6pt-radius code well (8pt inner
 * padding, mono 12pt secondary, 18pt leading).
 */
import type { TextStyle, ViewStyle } from "nsh";
import { focusRing, read, toneColor, transitionStyle, useLookAxis, type Live } from "./common";
import { TONE_DURATIONS } from "../motion";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type ToneToolTraceStatus = "pending" | "running" | "done" | "error" | "cancelled";
export type ToneToolTraceDiffKind = "add" | "del" | "ctx";

export interface ToolTraceLookOptions {
  open?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Formats a trace duration: invalid/negative → `0ms`, ≥1000ms → `1.2s`, else rounded ms. */
export function formatTraceDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "0ms";
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
}

/** JSON stringify that survives BigInt and cycles and truncates past `maxChars`. */
export function traceJsonStringify(
  value: unknown,
  options?: { space?: number; maxChars?: number },
): string {
  const seen = new WeakSet<object>();
  const space = options?.space;
  const maxChars = options?.maxChars;
  try {
    const result = JSON.stringify(
      value,
      (_key, val: unknown) => {
        if (typeof val === "bigint") return `${val.toString()}n`;
        if (typeof val === "object" && val !== null) {
          if (seen.has(val)) return "[Circular]";
          seen.add(val);
        }
        return val;
      },
      space,
    );
    if (result === undefined) return "";
    if (maxChars !== undefined && result.length > maxChars) {
      return `${result.slice(0, maxChars)}\n… (truncated)`;
    }
    return result;
  } catch {
    return String(value);
  }
}

export function toolTraceLook(options: ToolTraceLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const extra = () => read(options.style) ?? {};
  const open = () => !!read(options.open);
  const micro = TONE_DURATIONS.micro ?? 110;
  const smLine = m.text.sm * 1.5;
  const captionLine = m.text.caption * 1.5;

  return {
    /** Root column + merged style. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        ...extra(),
      };
    },
    /** Trigger row button. */
    get triggerStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderRadius: m.radii.md,
        paddingHorizontal: 6,
        paddingVertical: 4,
        backgroundColor: "transparent",
        ...(axis.pointer ? {} : { minHeight: 44 }),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get triggerHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get triggerFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get triggerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get triggerIconBoxStyle(): ViewStyle {
      return { width: 13, height: 13, flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    /** Summary title: 14pt/500 secondary, single line ellipsis. */
    get summaryStyle(): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 500,
        lineHeight: captionLine,
        color: toneColor("tone-ink-secondary"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Trigger chevron: rotates 180° while open. */
    triggerChevronStyle(isOpen: boolean): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    /** Running shimmer text (caption 14 in the trigger, sm 13 in a step). */
    shimmerStyle(fontSize: number): TextStyle {
      return {
        fontSize,
        fontWeight: 500,
        lineHeight: fontSize * 1.5,
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Steps panel: start-indented 8pt, 1pt start rule, 16pt start padding. */
    get stepsStyle(): ViewStyle {
      return {
        marginStart: 8,
        marginTop: 4,
        flexDirection: "column",
        gap: 8,
        borderStartWidth: 1,
        borderStartColor: toneColor("tone-border"),
        paddingStart: 16,
        minWidth: 0,
      };
    },
    /** Step wrapper column (children carry explicit 6pt top margins so a closed Collapsible adds no gap). */
    get stepWrapStyle(): ViewStyle {
      return { flexDirection: "column", minWidth: 0 };
    },
    /** Step row button (steps with IO). */
    get stepButtonStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderRadius: m.radii.sm,
        paddingHorizontal: 4,
        paddingVertical: 2,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get stepButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get stepButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Static step row (no IO): no padding. */
    get stepStaticRowStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get stepLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get statusBoxStyle(): ViewStyle {
      return {
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    /** Mono tool name: 13pt/500 muted, non-shrinking. */
    get toolStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: smLine,
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
    /** Settled step label: muted for pending/cancelled, secondary otherwise. */
    stepLabelStyle(status: ToneToolTraceStatus | undefined): TextStyle {
      const quiet = status === "pending" || status === "cancelled";
      return {
        fontSize: m.text.sm,
        fontWeight: 400,
        lineHeight: smLine,
        color: toneColor(quiet ? "tone-ink-muted" : "tone-ink-secondary"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get stepRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 0,
      };
    },
    get durationStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 400,
        lineHeight: smLine,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Per-step IO chevron: rotates 180° when expanded. */
    stepChevronStyle(expanded: boolean): ViewStyle {
      return {
        alignItems: "center",
        justifyContent: "center",
        transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
        ...transitionStyle(axis, "transform", { durationMs: micro }),
      };
    },
    /** IO panel: 6pt-gap column, 10pt radius, subtle fill/edge, 8pt padding. */
    get ioPanelStyle(): ViewStyle {
      return {
        flexDirection: "column",
        gap: 6,
        marginTop: 6,
        borderRadius: m.radii.md,
        borderWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        padding: 8,
        minWidth: 0,
      };
    },
    get ioBlockStyle(): ViewStyle {
      return { flexDirection: "column", minWidth: 0 };
    },
    get ioLabelStyle(): TextStyle {
      return {
        fontSize: m.text.xs,
        fontWeight: 500,
        lineHeight: m.text.xs * 1.5,
        color: toneColor("tone-ink-muted"),
        marginBottom: 4,
      };
    },
    /** Code well: max 160pt tall, 6pt radius, surface fill. */
    get ioPreStyle(): ViewStyle {
      return {
        maxHeight: 160,
        borderRadius: m.radii.sm,
        backgroundColor: toneColor("tone-bg-surface"),
        width: "100%",
      };
    },
    get ioPreInnerStyle(): ViewStyle {
      return { padding: 8, minWidth: 0 };
    },
    get ioCodeStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: m.text.xs,
        fontWeight: 400,
        lineHeight: m.text.xs * 1.5,
        color: toneColor("tone-ink-secondary"),
      };
    },
    /** Icon tints (read reactively on every render). */
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get faintInk(): string {
      return toneColor("tone-ink-faint");
    },
    get dangerInk(): string {
      return toneColor("tone-danger-ink");
    },
    get successInk(): string {
      return toneColor("tone-success-ink");
    },
    /** Chevron rotation state helper for the trigger (bound in the UI). */
    get isOpen(): boolean {
      return open();
    },
  };
}
