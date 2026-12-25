/**
 * Approval card look: Tone's agent action-approval card (`.tone-card`
 * p-20 with risk-colored edge/ring/background transitions), header with
 * shield icon + 15pt/600 title + risk/status badges, mono scope lines,
 * divided subtle parameter rows (mono key/description/value or sm input),
 * session-allow checkbox, reject-reason panel and Decline/Approve footer
 * actions.
 *
 * Risk edges (pending only): medium → `tone-border-strong`; high →
 * `tone-danger-border`; critical → `tone-danger` edge, 1pt
 * `tone-danger-border` ring and a 45% `tone-danger-soft` + 55%
 * `tone-bg-card` color mix background. Accepted/declined cards fall back to
 * the plain card edge. Colors transition over 160ms.
 */
import { windowSize, type InputStyle, type TextStyle, type ViewStyle } from "nsh";
import { hexWithAlpha, parseColor, rgbaToHex } from "../color";
import { read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";
import { TONE_DURATIONS } from "../motion";

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type ToneApprovalRiskLevel = "low" | "medium" | "high" | "critical";
export type ToneApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalCardLookOptions {
  riskLevel?: Live<ToneApprovalRiskLevel | undefined>;
  status?: Live<ToneApprovalStatus | undefined>;
  style?: Live<ViewStyle | undefined>;
}

/** Badge tone for a risk level (low → neutral, medium → warning, high/critical → destructive). */
export function approvalRiskBadgeTone(level?: ToneApprovalRiskLevel): "neutral" | "warning" | "danger" {
  if (level === "medium") return "warning";
  if (level === "high" || level === "critical") return "danger";
  return "neutral";
}

/** Whether the risk level is an alert (high / critical). */
export function approvalRiskIsAlert(level?: ToneApprovalRiskLevel): boolean {
  return level === "high" || level === "critical";
}

/**
 * Edge token override while pending: medium `tone-border-strong`, high
 * `tone-danger-border`, critical `tone-danger`; otherwise `null` (plain card).
 */
export function approvalRiskBorder(
  level?: ToneApprovalRiskLevel,
  status?: ToneApprovalStatus,
): string | null {
  if ((status ?? "pending") !== "pending") return null;
  if (level === "medium") return "tone-border-strong";
  if (level === "high") return "tone-danger-border";
  if (level === "critical") return "tone-danger";
  return null;
}

/** Header shield tint: muted once declined, warning for medium, danger for high/critical, else secondary. */
export function approvalRiskIconColor(
  level?: ToneApprovalRiskLevel,
  status?: ToneApprovalStatus,
): string {
  if ((status ?? "pending") === "rejected") return "tone-ink-muted";
  if (level === "medium") return "tone-warning";
  if (level === "high" || level === "critical") return "tone-danger";
  return "tone-ink-secondary";
}

function mixColor(a: string, b: string, weightA: number): string {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return a;
  const wa = weightA;
  const wb = 1 - weightA;
  const alpha = wa * ca.a + wb * cb.a;
  if (alpha <= 0) return "transparent";
  const ch = (x: number, y: number) =>
    Math.max(0, Math.min(255, Math.round((wa * ca.a * x + wb * cb.a * y) / alpha)));
  const hex = rgbaToHex({ r: ch(ca.r, cb.r), g: ch(ca.g, cb.g), b: ch(ca.b, cb.b), a: 1 });
  return hexWithAlpha(hex, Number(alpha.toFixed(3)));
}

export function approvalCardLook(options: ApprovalCardLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const risk = () => read(options.riskLevel);
  const status = () => read(options.status) ?? "pending";
  const extra = () => read(options.style) ?? {};
  const smLine = m.text.sm * 1.5;
  const wide = () => windowSize().width >= 640;
  const control = TONE_DURATIONS.control ?? 160;

  const criticalBackground = () =>
    mixColor(toneColor("tone-danger-soft"), toneColor("tone-bg-card"), 0.45);

  return {
    /** Card root overrides (edge / critical ring + mix background / transitions + style). */
    get cardStyle(): ViewStyle {
      const level = risk();
      const st = status();
      const border = approvalRiskBorder(level, st);
      const base: ViewStyle = {
        ...transitionStyle(axis, "border-color, background-color, box-shadow", { durationMs: control }),
        ...extra(),
      };
      if (st === "pending" && level === "critical") {
        const ring = `0 0 0 1px ${toneColor("tone-danger-border")}`;
        return {
          ...base,
          borderColor: toneColor("tone-danger"),
          backgroundColor: criticalBackground(),
          boxShadow: `${toneFinishes().elevation.shadowCard}, ${ring}`,
        };
      }
      if (border) {
        return { ...base, borderColor: toneColor(border) };
      }
      return base;
    },
    /** Critical background color helper (for inspection / tests). */
    get criticalBg(): string {
      return criticalBackground();
    },
    get bodyStyle(): ViewStyle {
      return { flexDirection: "column", minWidth: 0 };
    },
    /** Header: wrapping space-between row, gap 8. */
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get headerLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get iconBoxStyle(): ViewStyle {
      return { width: 16, height: 16, flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get titleStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 600,
        lineHeight: m.text.base * 1.5,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get headerRightStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        flexShrink: 0,
      };
    },
    get headerIconTint(): string {
      return toneColor(approvalRiskIconColor(risk(), status()));
    },
    /** Shield glyph: alert for high/critical, shield-check otherwise (alert triangle substitutes shield-alert). */
    get headerIcon(): "shield-check" | "triangle-alert" {
      return approvalRiskIsAlert(risk()) ? "triangle-alert" : "shield-check";
    },
    get riskBadgeTone(): "neutral" | "warning" | "danger" {
      return approvalRiskBadgeTone(risk());
    },
    /** Scope lines: 12pt top margin, 4pt gap, mono 13pt secondary, single-line ellipsis. */
    get scopeStyle(): ViewStyle {
      return { marginTop: 12, flexDirection: "column", gap: 4, minWidth: 0 };
    },
    get scopeLineStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: m.text.sm,
        fontWeight: 400,
        lineHeight: smLine,
        color: toneColor("tone-ink-secondary"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Parameter list: 12pt top margin, 10pt corners, subtle fill, clipped dividers. */
    get paramsStyle(): ViewStyle {
      return {
        marginTop: 12,
        borderRadius: m.radii.md,
        backgroundColor: toneColor("tone-bg-subtle"),
        overflow: "hidden",
        flexDirection: "column",
        minWidth: 0,
      };
    },
    paramRowStyle(first: boolean): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minWidth: 0,
        ...(first ? {} : { borderTopWidth: 1, borderTopColor: toneColor("tone-border-subtle") }),
      };
    },
    get paramLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "baseline",
        gap: 6,
        flexGrow: 1,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get paramKeyStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: smLine,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get paramDescriptionStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 400,
        lineHeight: smLine,
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get paramValueStyle(): TextStyle {
      return {
        fontFamily: MONO_FONT,
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: smLine,
        color: toneColor("tone-ink"),
        fontVariant: ["tabular-nums"],
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Editable parameter input wrapper: min 140, grows, max 240 from 640pt up. */
    get paramInputWrapStyle(): ViewStyle {
      return {
        minWidth: 140,
        flexGrow: 1,
        flexShrink: 1,
        ...(wide() ? { maxWidth: 240 } : {}),
      };
    },
    /** Editable parameter input text: mono, end-aligned. */
    get paramInputStyle(): InputStyle {
      return {
        fontFamily: MONO_FONT,
        textAlign: "right",
      };
    },
    /** Session checkbox wrapper: 14pt top padding. */
    get sessionWrapStyle(): ViewStyle {
      return { paddingTop: 14 };
    },
    /** Reject panel wrapper: 12pt top padding. */
    get rejectWrapStyle(): ViewStyle {
      return { paddingTop: 12 };
    },
    /** Reject panel row: subtle 10pt-radius 10pt pad column under 640pt, row centred from 640pt. */
    get rejectRowStyle(): ViewStyle {
      return {
        flexDirection: wide() ? "row" : "column",
        alignItems: wide() ? "center" : "stretch",
        gap: 8,
        borderRadius: m.radii.md,
        backgroundColor: toneColor("tone-bg-subtle"),
        padding: 10,
      };
    },
    get rejectInputWrapStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minWidth: 0 };
    },
    get rejectButtonsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 6,
        flexShrink: 0,
      };
    },
    get rejectErrorStyle(): TextStyle {
      return {
        marginTop: 6,
        fontSize: m.text.sm,
        fontWeight: 400,
        lineHeight: smLine,
        color: toneColor("tone-danger-ink"),
      };
    },
    /** Actions row: 14pt top padding, wrapping, end-aligned, gap 8. */
    get actionsRowStyle(): ViewStyle {
      return {
        paddingTop: 14,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
      };
    },
  };
}
