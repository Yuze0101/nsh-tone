/**
 * Prompt composer look: Tone's AI chat input card (`.tone-card p-3.5` with
 * focus-within input-focus edge/shadow, attachments + mentions bars, slash /
 * mention completion menu, ghost attach control, context ring, primary
 * send/stop button).
 *
 * Root: the card surface (`tone-bg-card`, 1pt edge, 16pt continuous corners,
 * `shadowCard`, 14pt padding, no gaps so children use explicit margins).
 * While the input is focused the border turns `tone-control-accent` and the
 * shadow swaps to `tone-input-focus`; while files drag over it the border
 * turns `tone-accent` with a 1pt `tone-ring` halo.
 *
 * Completion menu (in-flow above the input): a floating glass surface (solid
 * popover paper + `tone-border` + popover shadow; `tone-border-strong` in dark)
 * with 16pt corners, 1pt border, clipped, 6pt inner padding, 224pt max-height
 * scroll, a 13pt/500 muted heading and full-width option buttons (10/6pt
 * padding, 8pt radius, 8pt gap; active row `tone-bg-selected`, hover
 * `tone-bg-hover`, touch min-height 44pt).
 *
 * Attachment chips: 28pt icon tile + name (13pt/500 ink) + optional size
 * (13pt tabular muted) + 20pt remove button, `tone-bg-subtle` fill, 8pt
 * radius, 200pt max width. Mention chips: neutral ToneBadge (22pt) holding
 * a 12pt kind icon, mono 12pt/600 label and a 16pt remove button.
 *
 * Input: borderless transparent multiline Input, 16pt text under 640pt and
 * `text.base` above, body leading (`leadingBody`), ink, faint placeholder,
 * 44–200pt auto-growing height. Footer row: attach + model control + context
 * percent badge (16pt ring + 13pt/500 muted tabular text) on the left, the
 * primary icon-sm send/stop button on the right.
 */
import { windowSize, type InputStyle, type TextStyle, type ViewStyle } from "nsh";
import { focusRing, read, toneColor, toneFinishes, transitionStyle, useLookAxis, type Live } from "./common";
import { cardStyle, glassSurfaceLook } from "./surface";
import { toneInputFocusShadow } from "../finishes";
import { TONE_DURATIONS } from "../motion";

export const PROMPT_COMPOSER_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export type ToneMentionKind = "file" | "skill" | "command" | "plugin";
export type ToneAttachmentKind = "image" | "file" | "audio";

export interface PromptComposerLookOptions {
  focused?: Live<boolean | undefined>;
  dragOver?: Live<boolean | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function promptComposerLook(options: PromptComposerLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const focused = () => !!read(options.focused);
  const dragOver = () => !!read(options.dragOver);
  const isSmall = () => windowSize().width < 640;
  const inputFont = () => (isSmall() ? 16 : m.text.base);
  const menuSurface = () => glassSurfaceLook("floating");

  return {
    /** Card root: 14pt padding, relative, no gap, focus/drag edge + shadow. */
    get rootStyle(): ViewStyle {
      return cardStyle({
        variant: "raised",
        padding: 14,
        style: () => ({
          position: "relative",
          flexDirection: "column",
          gap: 0,
          minWidth: 0,
          borderColor: dragOver()
            ? toneColor("tone-accent")
            : focused()
              ? toneColor("tone-control-accent")
              : toneColor("tone-border"),
          boxShadow: dragOver()
            ? `0 0 0 1px ${toneColor("tone-ring")}`
            : focused()
              ? toneInputFocusShadow()
              : toneFinishes().elevation.shadowCard,
          ...transitionStyle(axis, "border-color, box-shadow", { durationMs: TONE_DURATIONS.micro ?? 110 }),
          ...(read(options.style) ?? {}),
        }),
      });
    },
    /** Completion menu: floating glass panel overlaid above the composer. */
    get menuStyle(): ViewStyle {
      return {
        ...menuSurface(),
        borderRadius: m.radii.lg,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        overflow: "hidden",
        width: "100%",
        boxShadow: toneFinishes().elevation.shadowPopover,
      };
    },
    get menuScrollStyle(): ViewStyle {
      return { maxHeight: 224 };
    },
    get menuInnerStyle(): ViewStyle {
      return { padding: 6 };
    },
    get menuHeadingStyle(): TextStyle {
      return {
        paddingHorizontal: 8,
        paddingVertical: 4,
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
      };
    },
    optionStyle(active: boolean): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderRadius: m.radii.md,
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: active ? toneColor("tone-bg-selected") : "transparent",
        ...(axis.touch ? { minHeight: 44 } : {}),
        ...transitionStyle(axis, "background-color, border-color, color", { durationMs: TONE_DURATIONS.micro ?? 110 }),
      };
    },
    get optionHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get optionFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get optionLeftStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1, minWidth: 0 };
    },
    get optionIconStyle(): ViewStyle {
      return { flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get commandStyle(): TextStyle {
      return {
        fontFamily: PROMPT_COMPOSER_MONO_FONT,
        fontSize: m.text.sm,
        fontWeight: 600,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink"),
        flexShrink: 0,
      };
    },
    get optionDescriptionStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get mentionLabelOptionStyle(): TextStyle {
      return {
        fontFamily: PROMPT_COMPOSER_MONO_FONT,
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink"),
        flexShrink: 1,
        minWidth: 0,
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get optionKindStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        flexShrink: 0,
      };
    },
    /** Attachment chips bar. */
    get attachmentsStyle(): ViewStyle {
      return {
        marginBottom: 8,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
      };
    },
    get attachmentChipStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        maxWidth: 200,
        borderRadius: m.radii.md,
        backgroundColor: toneColor("tone-bg-subtle"),
        padding: 4,
        paddingEnd: 8,
      };
    },
    get attachmentIconStyle(): ViewStyle {
      return {
        width: 28,
        height: 28,
        borderRadius: m.radii.sm,
        backgroundColor: toneColor("tone-bg-surface"),
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get attachmentPreviewStyle(): ViewStyle {
      return {
        width: 28,
        height: 28,
        borderRadius: m.radii.sm,
        objectFit: "cover",
        flexShrink: 0,
      };
    },
    get attachmentBodyStyle(): ViewStyle {
      return { minWidth: 0, flexGrow: 1, flexShrink: 1 };
    },
    get attachmentNameStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink"),
        numberOfLines: 1,
        textOverflow: "ellipsis",
      };
    },
    get attachmentSizeStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Small icon-only remove buttons (chips + mentions). */
    get chipRemoveStyle(): ViewStyle {
      return {
        width: 20,
        height: 20,
        borderRadius: m.radii.sm,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110 }),
      };
    },
    get chipRemoveHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get chipRemoveFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    /** Mention chips bar (neutral badges). */
    get mentionsStyle(): ViewStyle {
      return {
        marginBottom: 8,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
      };
    },
    get mentionBadgeStyle(): ViewStyle {
      return { paddingRight: 6 };
    },
    get mentionContentStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    get mentionIconStyle(): ViewStyle {
      return { flexShrink: 0, alignItems: "center", justifyContent: "center" };
    },
    get mentionLabelStyle(): TextStyle {
      return {
        fontFamily: PROMPT_COMPOSER_MONO_FONT,
        fontSize: m.text.xs,
        fontWeight: 600,
        lineHeight: 16,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get mentionRemoveStyle(): ViewStyle {
      return {
        width: 16,
        height: 16,
        borderRadius: m.radii.sm,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        backgroundColor: "transparent",
        ...transitionStyle(axis, "background-color, color", { durationMs: TONE_DURATIONS.micro ?? 110 }),
      };
    },
    /** Multiline input: borderless transparent well, 44–200pt auto height. */
    inputStyle(): InputStyle {
      const fontSize = inputFont();
      return {
        width: "100%",
        minHeight: 44,
        maxHeight: 200,
        padding: 0,
        borderWidth: 0,
        backgroundColor: "transparent",
        fontSize,
        lineHeight: Math.round(fontSize * m.leadingBody * 100) / 100,
        color: toneColor("tone-ink"),
        placeholderColor: toneColor("tone-ink-faint"),
        caretColor: toneColor("tone-ink"),
      };
    },
    /** Footer row: controls left, send/stop right. */
    get footerStyle(): ViewStyle {
      return {
        marginTop: 8,
        paddingTop: 4,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get footerLeftStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 8 };
    },
    /** Context usage badge: 16pt ring + 13pt/500 muted tabular text. */
    get contextStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        borderRadius: m.radii.sm,
        paddingHorizontal: 8,
        paddingVertical: 4,
      };
    },
    get ringStyle(): ViewStyle {
      return { width: 16, height: 16, flexShrink: 0 };
    },
    get contextTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: m.text.sm * 1.5,
        color: toneColor("tone-ink-muted"),
        fontVariant: ["tabular-nums"],
      };
    },
    /** Stop square glyph inside the primary icon button. */
    get stopGlyphStyle(): ViewStyle {
      return {
        width: 10,
        height: 10,
        borderRadius: 2,
        backgroundColor: toneColor("tone-ink-on-primary"),
      };
    },
  };
}
