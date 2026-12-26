/**
 * Inline review look: Tone UI's AI inline sentence-diff card with instant
 * accept / revert controls, on NSH Views, `nsh/base` Link, ToneBadge,
 * ToneButton and ToneIcon.
 *
 * Root: full-width `.tone-card` paper (`card` fill, 1pt `tone-border`,
 * `radii.lg` (16) continuous corners, `shadowCard`, clipping overflow).
 * Meta bar: wrapped row (space-between, 8pt gap, `subtle` fill, 1pt
 * `tone-border-subtle` bottom edge, 16×10pt padding; compact 12×8) with a left
 * group (8pt gaps): 13pt `cpu` glyph + 14pt/500 ink status label
 * ("Suggested Edit" / "Edit Applied" / "Reverted to Original", zh localized),
 * optional sm `ToneBadge` confidence pill (green ≥85%, warning ≥60%, neutral
 * otherwise, tabular digits) and optional source chip (13pt secondary link
 * chip with 11pt arrow-up-right glyph and 160pt label cap, or a muted
 * 180pt-capped plain chip when no safe href exists). The right action group
 * (6pt gaps, non-shrinking) swaps between ghost Dismiss + primary Accept
 * (`pending`), secondary Undo (`accepted`) and secondary Re-apply (`reverted`).
 *
 * Body: 16×14pt padding (compact 12×10). `pending` renders a word-level
 * sentence diff: removed runs on `tone-danger-soft` with `tone-danger-ink`
 * text, 60%-alpha `tone-danger` strikethrough, 6pt corners and 4×2pt padding
 * with 2pt side margins; added runs on `tone-success-soft` with
 * `tone-success-ink`; equal runs inherit the 14pt `tone-ink` 1.68-leading
 * paragraph. `accepted` renders the proposed sentence in ink, `reverted` the
 * original in `tone-text-secondary`. Optional rationale sits under an 8pt
 * top margin and a 1pt `tone-border-subtle` rule with 8pt top padding in
 * 14pt `tone-text-muted`.
 */
import type { TextStyle, ViewStyle } from "nsh";
import {
  alphaOf,
  focusRing,
  read,
  toneColor,
  toneFinishes,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import { isChineseLocale } from "./mobile-search-bar";
import { formatToneNumber } from "./rolling-number";

/** Review lifecycle: awaiting a decision, proposal applied, or original restored. */
export type ToneInlineReviewStatus = "pending" | "accepted" | "reverted";

/** Word-diff part kind: unchanged, removed from the original, or added by the proposal. */
export type ToneInlineReviewDiffKind = "equal" | "removed" | "added";

/** One word-diff run (adjacent runs of the same kind are merged). */
export interface ToneInlineReviewDiffPart {
  kind: ToneInlineReviewDiffKind;
  value: string;
}

/** Provenance / citation shown as a chip in the meta bar. */
export interface ToneInlineReviewSource {
  /** Visible chip text (e.g. `client-pool.ts:42`). */
  label: string;
  /** Optional destination; only safe hrefs render as a link chip. */
  href?: string;
}

/** Confidence badge tone derived from the normalized percentage. */
export type ToneInlineReviewConfidenceTone = "success" | "warning" | "neutral";

/** Localized copy for every visible label and action. */
export interface ToneInlineReviewCopy {
  pendingLabel: string;
  acceptedLabel: string;
  revertedLabel: string;
  confidencePrefix: string;
  dismiss: string;
  accept: string;
  undo: string;
  reapply: string;
}

/** Reactively-read options for `inlineReviewLook`. */
export interface InlineReviewLookOptions {
  /** Compact density (12×8 meta bar, 12×10 body) instead of 16×10 / 16×14. */
  compact?: Live<boolean | undefined>;
  /** Active review status; `reverted` softens the body sentence to secondary ink. */
  status?: Live<ToneInlineReviewStatus | string | undefined>;
  /** Extra root style over the card. */
  style?: Live<ViewStyle | undefined>;
}

export const INLINE_REVIEW_DEFAULT_STATUS: ToneInlineReviewStatus = "pending";
/** Body paragraph leading (`leading-[1.68]`). */
export const INLINE_REVIEW_BODY_LEADING = 1.68;
export const INLINE_REVIEW_META_PAD_X = 16;
export const INLINE_REVIEW_META_PAD_Y = 10;
export const INLINE_REVIEW_COMPACT_META_PAD_X = 12;
export const INLINE_REVIEW_COMPACT_META_PAD_Y = 8;
export const INLINE_REVIEW_BODY_PAD_X = 16;
export const INLINE_REVIEW_BODY_PAD_Y = 14;
export const INLINE_REVIEW_COMPACT_BODY_PAD_X = 12;
export const INLINE_REVIEW_COMPACT_BODY_PAD_Y = 10;
export const INLINE_REVIEW_META_GAP = 8;
export const INLINE_REVIEW_STATUS_ICON_GAP = 6;
export const INLINE_REVIEW_ACTION_GAP = 6;
export const INLINE_REVIEW_SOURCE_GAP = 4;
export const INLINE_REVIEW_SOURCE_MAX_WIDTH = 180;
export const INLINE_REVIEW_SOURCE_LABEL_MAX_WIDTH = 160;
export const INLINE_REVIEW_CONFIDENCE_SUCCESS_MIN = 85;
export const INLINE_REVIEW_CONFIDENCE_WARNING_MIN = 60;
export const INLINE_REVIEW_DIFF_PAD_X = 4;
export const INLINE_REVIEW_DIFF_PAD_Y = 2;
export const INLINE_REVIEW_DIFF_MARGIN_X = 2;
export const INLINE_REVIEW_RATIONALE_MARGIN_TOP = 8;
export const INLINE_REVIEW_RATIONALE_PAD_TOP = 8;
/** Upper bound on LCS table cells before falling back to a whole-text replace. */
export const INLINE_REVIEW_DIFF_MAX_CELLS = 400_000;

// jsdiff `diffWordsWithSpace` token characters: extended Latin word chars,
// punctuation, whitespace runs (excluding newlines) and individual newlines.
const INLINE_REVIEW_WORD_CHARS =
  "a-zA-Z0-9_\\u00AD\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02C6\\u02C8-\\u02D7\\u02DE-\\u02FF\\u1E00-\\u1EFF";

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Normalizes a review status (`accepted` / `reverted`; anything else → `pending`). */
export function resolveInlineReviewStatus(status?: string | null): ToneInlineReviewStatus {
  return status === "accepted" || status === "reverted" ? status : "pending";
}

/** Controlled status wins over the uncontrolled internal value (both normalized). */
export function resolveInlineReviewActiveStatus(
  controlled?: string | null,
  internal?: string | null,
): ToneInlineReviewStatus {
  return controlled !== undefined ? resolveInlineReviewStatus(controlled) : resolveInlineReviewStatus(internal);
}

/** Localized labels and actions for the review (`zh*` → Chinese). */
export function resolveInlineReviewCopy(locale?: string | null): ToneInlineReviewCopy {
  return isChineseLocale(locale ?? undefined)
    ? {
        pendingLabel: "建议修改",
        acceptedLabel: "已应用修改",
        revertedLabel: "已恢复原文",
        confidencePrefix: "置信度",
        dismiss: "忽略",
        accept: "接受",
        undo: "一键撤回",
        reapply: "重新应用",
      }
    : {
        pendingLabel: "Suggested Edit",
        acceptedLabel: "Edit Applied",
        revertedLabel: "Reverted to Original",
        confidencePrefix: "Conf.",
        dismiss: "Dismiss",
        accept: "Accept",
        undo: "Undo",
        reapply: "Re-apply",
      };
}

/** Status label for the meta bar: Suggested Edit / Edit Applied / Reverted to Original (zh localized). */
export function resolveInlineReviewStatusLabel(
  status?: ToneInlineReviewStatus | string | null,
  locale?: string | null,
): string {
  const copy = resolveInlineReviewCopy(locale);
  const s = resolveInlineReviewStatus(status);
  return s === "accepted" ? copy.acceptedLabel : s === "reverted" ? copy.revertedLabel : copy.pendingLabel;
}

/**
 * Normalizes confidence to a rounded integer percentage: `null` when absent or
 * non-finite; values in 0..1 multiply by 100, then clamp 0..100 and round.
 */
export function normalizeInlineReviewConfidence(confidence?: number | null): number | null {
  if (confidence === undefined || confidence === null || !Number.isFinite(confidence)) return null;
  const pct = confidence <= 1 && confidence >= 0 ? confidence * 100 : confidence;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/** Confidence badge tone: ≥85 success, ≥60 warning, otherwise (or no confidence) neutral. */
export function resolveInlineReviewConfidenceTone(
  pct?: number | null,
): ToneInlineReviewConfidenceTone {
  if (pct === undefined || pct === null || !Number.isFinite(pct)) return "neutral";
  if (pct >= INLINE_REVIEW_CONFIDENCE_SUCCESS_MIN) return "success";
  if (pct >= INLINE_REVIEW_CONFIDENCE_WARNING_MIN) return "warning";
  return "neutral";
}

/** Badge text: `Conf. 96%` / `置信度 96%` (`formatToneNumber`, 0 decimals). */
export function formatInlineReviewConfidence(pct: number, locale?: string | null): string {
  const copy = resolveInlineReviewCopy(locale);
  return `${copy.confidencePrefix} ${formatToneNumber(pct, { locale: locale ?? undefined, decimals: 0 })}%`;
}

/** Splits text like jsdiff's `diffWordsWithSpace`: words, whitespace runs, newlines and single symbols. */
export function tokenizeInlineReviewWords(text: string): string[] {
  if (!text) return [];
  const re = new RegExp(
    `(\\r?\\n)|[${INLINE_REVIEW_WORD_CHARS}]+|[^\\S\\n\\r]+|[^${INLINE_REVIEW_WORD_CHARS}]`,
    "g",
  );
  return text.match(re) ?? [];
}

/**
 * Word-level inline diff between the original and proposed sentences.
 * Tokenization and result ordering match jsdiff's `diffWordsWithSpace` for
 * sentence-scale inputs: LCS over whitespace-attached tokens, removing before
 * adding on ties, with adjacent same-kind runs merged. Identical texts yield
 * a single equal part (or `[]` when both are empty); huge inputs fall back to
 * one removed + one added part.
 */
export function computeInlineReviewDiff(
  original: string,
  proposed: string,
): ToneInlineReviewDiffPart[] {
  if (original === proposed) {
    return original ? [{ kind: "equal", value: original }] : [];
  }
  const a = tokenizeInlineReviewWords(original);
  const b = tokenizeInlineReviewWords(proposed);
  const n = a.length;
  const m = b.length;
  const parts: ToneInlineReviewDiffPart[] = [];
  const push = (kind: ToneInlineReviewDiffKind, value: string) => {
    if (!value) return;
    const last = parts[parts.length - 1];
    if (last && last.kind === kind) last.value += value;
    else parts.push({ kind, value });
  };
  if ((n + 1) * (m + 1) > INLINE_REVIEW_DIFF_MAX_CELLS) {
    push("removed", original);
    push("added", proposed);
    return parts;
  }
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i]![j] = a[i] === b[j] ? dp[i + 1]![j + 1]! + 1 : Math.max(dp[i + 1]![j]!, dp[i]![j + 1]!);
    }
  }
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      push("equal", a[i]!);
      i += 1;
      j += 1;
    } else if (dp[i + 1]![j]! >= dp[i]![j + 1]!) {
      push("removed", a[i]!);
      i += 1;
    } else {
      push("added", b[j]!);
      j += 1;
    }
  }
  while (i < n) {
    push("removed", a[i]!);
    i += 1;
  }
  while (j < m) {
    push("added", b[j]!);
    j += 1;
  }
  return parts;
}

/** Tone's safe-href sanitizer: strips control characters and allows hash/query/relative/root paths + http/https/mailto/tel. */
export function sanitizeInlineReviewHref(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  let cleaned = "";
  for (let i = 0; i < raw.length; i += 1) {
    const code = raw.charCodeAt(i);
    if (code >= 0x20 && code !== 0x7f) cleaned += raw[i];
  }
  cleaned = cleaned.trim();
  if (!cleaned) return undefined;
  if (
    cleaned.startsWith("#") ||
    cleaned.startsWith("?") ||
    cleaned.startsWith("./") ||
    cleaned.startsWith("../") ||
    (cleaned.startsWith("/") && !cleaned.startsWith("//") && !cleaned.startsWith("/\\"))
  ) {
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return cleaned;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

/** Whether the rationale slot renders (Tone's truthy `rationale && …` check). */
export function inlineReviewHasRationale(rationale?: unknown): boolean {
  return Boolean(rationale);
}

export function inlineReviewLook(options: InlineReviewLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const extra = () => read(options.style) ?? {};
  const compact = () => read(options.compact) === true;
  const status = () => resolveInlineReviewStatus(read(options.status));
  const micro = TONE_DURATIONS.micro ?? 110;
  const caption = () => m().text.caption ?? 14;
  const sm = () => m().text.sm ?? 13;
  const medium = () => m().weights.medium ?? 500;
  const radii = () => m().radii;
  const bodyLine = () => round2(caption() * INLINE_REVIEW_BODY_LEADING);
  const captionLine = () => Math.round(caption() * 1.5);
  const smLine = () => sm() * 1.5;

  const sourceChipBase = (): ViewStyle => ({
    flexDirection: "row",
    alignItems: "center",
    gap: INLINE_REVIEW_SOURCE_GAP,
    borderRadius: radii().sm,
    borderWidth: 1,
    borderColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-surface"),
    paddingHorizontal: 8,
    paddingVertical: 2,
    flexShrink: 1,
    minWidth: 0,
  });

  return {
    /** `.tone-card` paper: card fill, 1pt border, 16pt continuous corners, shadowCard, clipping overflow. */
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minWidth: 0,
        borderRadius: radii().lg,
        borderCurve: "continuous",
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-card"),
        boxShadow: toneFinishes().elevation.shadowCard,
        overflow: "hidden",
        ...extra(),
      };
    },
    /** Meta bar: wrapped space-between row on subtle fill with a subtle bottom rule; 16×10 (compact 12×8). */
    get metaStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: INLINE_REVIEW_META_GAP,
        borderBottomWidth: 1,
        borderBottomColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: compact() ? INLINE_REVIEW_COMPACT_META_PAD_X : INLINE_REVIEW_META_PAD_X,
        paddingVertical: compact() ? INLINE_REVIEW_COMPACT_META_PAD_Y : INLINE_REVIEW_META_PAD_Y,
      };
    },
    /** Meta left group: wraps at 8pt gaps and shrinks before the actions. */
    get metaLeftStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: INLINE_REVIEW_META_GAP,
        flexShrink: 1,
        minWidth: 0,
      };
    },
    /** Status inscription row: 13pt CPU glyph + label with 6pt gap. */
    get statusStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: INLINE_REVIEW_STATUS_ICON_GAP,
      };
    },
    /** Status label: 14pt/500 ink on a 21pt line. */
    get statusLabelStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: medium(),
        lineHeight: captionLine(),
        color: toneColor("tone-ink"),
      };
    },
    /** Meta right action row: 6pt gaps, non-shrinking. */
    get metaActionsStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: INLINE_REVIEW_ACTION_GAP,
        flexShrink: 0,
      };
    },
    /** Plain source chip (no safe href): muted 13pt label capped at 180pt. */
    get sourceChipStyle(): ViewStyle {
      return {
        ...sourceChipBase(),
        maxWidth: INLINE_REVIEW_SOURCE_MAX_WIDTH,
      };
    },
    /** Source link chip (`nsh/base` Link): same chip geometry, hover border `tone-border-hover`. */
    get sourceLinkStyle(): ViewStyle {
      return {
        ...sourceChipBase(),
        ...transitionStyle(axis, "border-color, color", { durationMs: micro }),
      };
    },
    get sourceLinkHoverStyle(): ViewStyle {
      return { borderColor: toneColor("tone-border-hover") };
    },
    get sourceLinkFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Fallback source label: 13pt muted, single line ellipsis. */
    get sourceLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        fontWeight: 400,
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Link source label: 13pt secondary (ink while hovered), 160pt cap, single line ellipsis. */
    sourceLinkLabelStyle(hovered: boolean): TextStyle {
      return {
        fontSize: sm(),
        fontWeight: 400,
        lineHeight: smLine(),
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
        maxWidth: INLINE_REVIEW_SOURCE_LABEL_MAX_WIDTH,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    /** Link glyph tint: secondary, ink while hovered. */
    sourceIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-secondary");
    },
    /** Body padding: 16×14 (compact 12×10). */
    get bodyStyle(): ViewStyle {
      return {
        paddingHorizontal: compact() ? INLINE_REVIEW_COMPACT_BODY_PAD_X : INLINE_REVIEW_BODY_PAD_X,
        paddingVertical: compact() ? INLINE_REVIEW_COMPACT_BODY_PAD_Y : INLINE_REVIEW_BODY_PAD_Y,
        minWidth: 0,
      };
    },
    /** Sentence paragraph: 14pt on 1.68 leading; ink unless reverted to secondary. */
    get bodyTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: bodyLine(),
        color: toneColor(
          status() === "reverted" ? "tone-ink-secondary" : "tone-ink",
        ),
      };
    },
    /** Removed word run: danger-soft chip, danger ink, 60%-alpha danger strikethrough. */
    get diffRemovedStyle(): TextStyle {
      return {
        color: toneColor("tone-danger-ink"),
        backgroundColor: toneColor("tone-danger-soft"),
        borderRadius: radii().sm,
        marginHorizontal: INLINE_REVIEW_DIFF_MARGIN_X,
        paddingHorizontal: INLINE_REVIEW_DIFF_PAD_X,
        paddingVertical: INLINE_REVIEW_DIFF_PAD_Y,
        textDecorationLine: "line-through",
        textDecorationColor: alphaOf(toneColor("tone-danger"), 0.6),
      };
    },
    /** Added word run: success-soft chip, success ink, no underline/strike. */
    get diffAddedStyle(): TextStyle {
      return {
        color: toneColor("tone-success-ink"),
        backgroundColor: toneColor("tone-success-soft"),
        borderRadius: radii().sm,
        marginHorizontal: INLINE_REVIEW_DIFF_MARGIN_X,
        paddingHorizontal: INLINE_REVIEW_DIFF_PAD_X,
        paddingVertical: INLINE_REVIEW_DIFF_PAD_Y,
        textDecorationLine: "none",
      };
    },
    /** Rationale block: 8pt top margin, 1pt subtle top rule, 8pt top padding. */
    get rationaleStyle(): ViewStyle {
      return {
        marginTop: INLINE_REVIEW_RATIONALE_MARGIN_TOP,
        borderTopWidth: 1,
        borderTopColor: toneColor("tone-border-subtle"),
        paddingTop: INLINE_REVIEW_RATIONALE_PAD_TOP,
        minWidth: 0,
      };
    },
    /** Rationale string: 14pt muted on a 21pt line. */
    get rationaleTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        fontWeight: 400,
        lineHeight: captionLine(),
        color: toneColor("tone-ink-muted"),
      };
    },
    /** Icon / text tints (read reactively on every render). */
    get ink(): string {
      return toneColor("tone-ink");
    },
    get secondaryInk(): string {
      return toneColor("tone-ink-secondary");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
  };
}
