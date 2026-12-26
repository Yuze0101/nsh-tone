/**
 * ToneInlineReview — Tone UI's AI inline sentence-review card on NSH Views,
 * `nsh/base` Link, ToneBadge, ToneButton and ToneIcon (bucket B).
 *
 * Shows a `.tone-card` with a meta bar (CPU glyph + status label, optional
 * confidence badge, optional source chip) and status-dependent actions
 * (Dismiss + Accept while pending, Undo once accepted, Re-apply once
 * reverted), over a sentence body that renders a word-level diff while
 * pending, the proposed text when accepted, or the secondary-ink original
 * when reverted. Optional rationale copy sits under a subtle rule. Status is
 * uncontrolled (`defaultStatus`) or controlled (`status`) and every action
 * reports through `onStatusChange`, `onAccept(proposed)` and
 * `onRevert(original)`.
 *
 * NSH deviations are documented in `docs-site/src/content/api/inline-review.*.md`:
 * the status paragraph swaps without Motion exit/enter animation, Tone's
 * RotateCcw / ExternalLink glyphs map to the bundled `refresh-cw` /
 * `arrow-up-right` icons, `rationale` accepts a string or JSX, haptic/sound
 * triggers are no-ops on NSH, and `className`/`class`/`testID`/`style` are
 * mapped onto the root View.
 */
import { locale as nshLocale, signal, Text, View, type JSX, type ViewStyle } from "nsh";
import { Link } from "nsh/base";
import {
  computeInlineReviewDiff,
  formatInlineReviewConfidence,
  inlineReviewHasRationale,
  inlineReviewLook,
  normalizeInlineReviewConfidence,
  resolveInlineReviewActiveStatus,
  resolveInlineReviewConfidenceTone,
  resolveInlineReviewCopy,
  resolveInlineReviewStatus,
  resolveInlineReviewStatusLabel,
  sanitizeInlineReviewHref,
  type ToneInlineReviewSource,
  type ToneInlineReviewStatus,
} from "../looks";
import { ToneIcon } from "../icons";
import { ToneBadge } from "./badge";
import { ToneButton } from "./button";

export {
  INLINE_REVIEW_BODY_LEADING,
  INLINE_REVIEW_BODY_PAD_X,
  INLINE_REVIEW_BODY_PAD_Y,
  INLINE_REVIEW_COMPACT_BODY_PAD_X,
  INLINE_REVIEW_COMPACT_BODY_PAD_Y,
  INLINE_REVIEW_COMPACT_META_PAD_X,
  INLINE_REVIEW_COMPACT_META_PAD_Y,
  INLINE_REVIEW_CONFIDENCE_SUCCESS_MIN,
  INLINE_REVIEW_CONFIDENCE_WARNING_MIN,
  INLINE_REVIEW_DEFAULT_STATUS,
  INLINE_REVIEW_DIFF_MARGIN_X,
  INLINE_REVIEW_DIFF_MAX_CELLS,
  INLINE_REVIEW_DIFF_PAD_X,
  INLINE_REVIEW_DIFF_PAD_Y,
  INLINE_REVIEW_META_GAP,
  INLINE_REVIEW_META_PAD_X,
  INLINE_REVIEW_META_PAD_Y,
  INLINE_REVIEW_RATIONALE_MARGIN_TOP,
  INLINE_REVIEW_RATIONALE_PAD_TOP,
  INLINE_REVIEW_SOURCE_GAP,
  INLINE_REVIEW_SOURCE_LABEL_MAX_WIDTH,
  INLINE_REVIEW_SOURCE_MAX_WIDTH,
  INLINE_REVIEW_STATUS_ICON_GAP,
  computeInlineReviewDiff,
  formatInlineReviewConfidence,
  inlineReviewHasRationale,
  normalizeInlineReviewConfidence,
  resolveInlineReviewActiveStatus,
  resolveInlineReviewConfidenceTone,
  resolveInlineReviewCopy,
  resolveInlineReviewStatus,
  resolveInlineReviewStatusLabel,
  sanitizeInlineReviewHref,
  tokenizeInlineReviewWords,
} from "../looks";
export type {
  InlineReviewLookOptions,
  ToneInlineReviewConfidenceTone,
  ToneInlineReviewCopy,
  ToneInlineReviewDiffKind,
  ToneInlineReviewDiffPart,
  ToneInlineReviewSource,
  ToneInlineReviewStatus,
} from "../looks";

export interface ToneInlineReviewProps {
  /** Original baseline text. */
  original: string;
  /** AI-proposed replacement text. */
  proposed: string;
  /** Confidence score (0..1 or 0..100) rendered as a subtle tabular badge. */
  confidence?: number;
  /** Optional citation / provenance chip (`label`, optional `href`). */
  source?: ToneInlineReviewSource;
  /** Controlled review status. */
  status?: ToneInlineReviewStatus;
  /** Uncontrolled initial status (default `"pending"`). */
  defaultStatus?: ToneInlineReviewStatus;
  /** Called whenever the status changes (accept, revert, or either action). */
  onStatusChange?: (status: ToneInlineReviewStatus) => void;
  /** Called when the proposed change is accepted; receives `proposed`. */
  onAccept?: (proposed: string) => void;
  /** Called when the review is reverted / dismissed; receives `original`. */
  onRevert?: (original: string) => void;
  /** Optional concise one-line rationale under the sentence (string or JSX). */
  rationale?: JSX.Element | string;
  /** Compact inline strip density (12×8 meta bar, 12×10 body). */
  compact?: boolean;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Extra root classes. */
  className?: string;
  /** Extra root classes (alias of `className`). */
  class?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style over the card. */
  style?: ViewStyle;
}

/**
 * ToneInlineReview: sentence-level AI edit card with word diff, confidence
 * badge, provenance chip, accept / revert actions and optional rationale.
 */
export function ToneInlineReview(props: ToneInlineReviewProps) {
  const internalStatus = signal<ToneInlineReviewStatus>(
    resolveInlineReviewStatus(props.defaultStatus),
  );
  const sourceHover = signal(false);
  const status = (): ToneInlineReviewStatus =>
    resolveInlineReviewActiveStatus(props.status, internalStatus());
  const look = inlineReviewLook({
    compact: () => props.compact,
    status: () => status(),
    style: () => props.style,
  });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = () => resolveInlineReviewCopy(resolvedLocale());
  const statusLabel = (): string => resolveInlineReviewStatusLabel(status(), resolvedLocale());

  const updateStatus = (next: ToneInlineReviewStatus): void => {
    if (props.status === undefined) internalStatus.set(next);
    props.onStatusChange?.(next);
  };
  const accept = (): void => {
    updateStatus("accepted");
    props.onAccept?.(props.proposed);
  };
  const revert = (): void => {
    updateStatus("reverted");
    props.onRevert?.(props.original);
  };

  const confidenceBadge = () => {
    const pct = normalizeInlineReviewConfidence(props.confidence);
    if (pct === null) return null;
    return (
      <ToneBadge
        testID={base("confidence")}
        tone={resolveInlineReviewConfidenceTone(pct)}
        size="sm"
        shape="rounded"
        label={formatInlineReviewConfidence(pct, resolvedLocale())}
      />
    );
  };

  const sourceChip = () => {
    const src = props.source;
    if (!src) return null;
    const href = sanitizeInlineReviewHref(src.href);
    if (href) {
      return (
        <Link
          testID={base("source")}
          href={href}
          openWith="system"
          accessibilityLabel={src.label}
          style={look.sourceLinkStyle}
          hoverStyle={look.sourceLinkHoverStyle}
          focusVisibleStyle={look.sourceLinkFocusVisibleStyle}
          onMouseEnter={() => sourceHover.set(true)}
          onMouseLeave={() => sourceHover.set(false)}
        >
          <Text
            testID={base("source-label")}
            style={look.sourceLinkLabelStyle(sourceHover())}
          >
            {src.label}
          </Text>
          <ToneIcon
            testID={base("source-icon")}
            name="arrow-up-right"
            size={11}
            strokeWidth={1.5}
            absoluteStrokeWidth
            tint={look.sourceIconTint(sourceHover())}
          />
        </Link>
      );
    }
    return (
      <View testID={base("source")} style={look.sourceChipStyle}>
        <Text testID={base("source-label")} style={look.sourceLabelStyle}>
          {src.label}
        </Text>
      </View>
    );
  };

  const actions = () => {
    const s = status();
    const c = copy();
    if (s === "pending") {
      return (
        <>
          <ToneButton
            testID={base("revert")}
            variant="ghost"
            size="sm"
            icon="refresh-cw"
            label={c.dismiss}
            onPress={revert}
          />
          <ToneButton
            testID={base("accept")}
            variant="primary"
            size="sm"
            icon="check"
            label={c.accept}
            onPress={accept}
          />
        </>
      );
    }
    if (s === "accepted") {
      return (
        <ToneButton
          testID={base("revert")}
          variant="secondary"
          size="sm"
          icon="refresh-cw"
          label={c.undo}
          onPress={revert}
        />
      );
    }
    return (
      <ToneButton
        testID={base("accept")}
        variant="secondary"
        size="sm"
        icon="check"
        label={c.reapply}
        onPress={accept}
      />
    );
  };

  const sentence = () => {
    const s = status();
    if (s === "accepted") return props.proposed;
    if (s === "reverted") return props.original;
    return computeInlineReviewDiff(props.original ?? "", props.proposed ?? "").map((part) =>
      part.kind === "removed" ? (
        <Text style={look.diffRemovedStyle}>{part.value}</Text>
      ) : part.kind === "added" ? (
        <Text style={look.diffAddedStyle}>{part.value}</Text>
      ) : (
        <Text>{part.value}</Text>
      ),
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("meta")} style={look.metaStyle}>
        <View testID={base("meta-left")} style={look.metaLeftStyle}>
          <View testID={base("status")} style={look.statusStyle}>
            <ToneIcon
              testID={base("status-icon")}
              name="cpu"
              size={13}
              strokeWidth={1.5}
              absoluteStrokeWidth
              tint={look.secondaryInk}
            />
            <Text testID={base("status-label")} style={look.statusLabelStyle}>
              {statusLabel()}
            </Text>
          </View>
          {confidenceBadge()}
          {sourceChip()}
        </View>
        <View testID={base("actions")} style={look.metaActionsStyle}>
          {actions()}
        </View>
      </View>
      <View testID={base("body")} style={look.bodyStyle}>
        <Text testID={base("text")} style={look.bodyTextStyle}>
          {sentence()}
        </Text>
        {inlineReviewHasRationale(props.rationale) ? (
          <View testID={base("rationale")} style={look.rationaleStyle}>
            {typeof props.rationale === "string" ? (
              <Text testID={base("rationale-text")} style={look.rationaleTextStyle}>
                {props.rationale}
              </Text>
            ) : (
              (props.rationale as JSX.Element)
            )}
          </View>
        ) : null}
      </View>
    </View>
  );
}

export const InlineReview = ToneInlineReview;
export type InlineReviewProps = ToneInlineReviewProps;
export default ToneInlineReview;
