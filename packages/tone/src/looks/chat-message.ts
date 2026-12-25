/**
 * Chat message look: Tone's conversation bubbles for system notes, right-aligned
 * user prompts and assistant answers (with streaming caret, aborted badge,
 * destructive error alert with retry, citations and action footer).
 *
 * System: a centred subtle pill (max 576pt, 6pt radius, 1pt `tone-border-subtle`,
 * `tone-bg-subtle`, 12/4pt padding, 13pt muted centred text).
 *
 * User: end-aligned column (gap 6) with an optional 4pt-padded header row
 * (author 13pt/500 secondary + avatar), a `max-w-xl` (576pt) 22pt-radius
 * `tone-bg-subtle` bubble (16/10pt padding, 15pt ink at relaxed 1.625
 * leading) and an end-aligned wrapping footer (gap 8, 13pt muted tabular
 * time).
 *
 * Assistant: stretch column (gap 8) with a header row (avatar + author, 13pt
 * muted, gap 8), optional full-width 8pt-gap meta slot, 15pt ink content at
 * Tone's 1.7 leading with an inline 1.5×15.75pt ink caret (marginStart 4,
 * verticalAlign −2.25) while streaming, optional neutral "Generation stopped"
 * badge for aborted runs, a destructive alert row with retry for errors,
 * 2pt-padded citations, and a wrapping footer (gap 8, paddingTop 2) with copy,
 * regenerate, actions and an auto-start tabular timestamp.
 */
import type { TextStyle, ViewStyle } from "nsh";
import { read, toneColor, useLookAxis, type Live } from "./common";

export type ToneChatMessageRole = "user" | "assistant" | "system";
export type ToneChatMessageStatus = "normal" | "error" | "aborted";

/** Tone's `max-w-xl` bubble/pill width in points (36rem). */
export const CHAT_MESSAGE_MAX_WIDTH = 576;

export interface ChatMessageLookOptions {
  role?: Live<ToneChatMessageRole | undefined>;
  style?: Live<ViewStyle | undefined>;
}

export function chatMessageLook(options: ChatMessageLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics();
  const role = () => read(options.role) ?? "assistant";
  const extra = () => read(options.style) ?? {};
  const smLine = m.text.sm * 1.5;
  const baseLine = m.text.base * 1.625;
  const answerLine = m.text.base * 1.7;
  const caretHeight = m.text.base * 1.05;
  const timestampText = (): TextStyle => ({
    fontSize: m.text.sm,
    fontWeight: 400,
    lineHeight: smLine,
    color: toneColor("tone-ink-muted"),
    fontVariant: ["tabular-nums"],
  });

  return {
    /** Root: role-specific column/row layout + custom style. */
    get rootStyle(): ViewStyle {
      const r = role();
      if (r === "system") {
        return {
          width: "100%",
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "flex-start",
          ...extra(),
        };
      }
      if (r === "user") {
        return {
          width: "100%",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 6,
          ...extra(),
        };
      }
      return {
        width: "100%",
        flexDirection: "column",
        alignItems: "stretch",
        gap: 8,
        ...extra(),
      };
    },
    /** System note pill. */
    get systemPillStyle(): ViewStyle {
      return {
        maxWidth: CHAT_MESSAGE_MAX_WIDTH,
        borderRadius: m.radii.sm,
        borderWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: 12,
        paddingVertical: 4,
        alignItems: "center",
        flexShrink: 1,
      };
    },
    get systemTextStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 400,
        lineHeight: smLine,
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    /** Header row (user end-side header has 4pt horizontal padding). */
    userHeaderStyle: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 4,
    } satisfies ViewStyle,
    get assistantHeaderStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      };
    },
    get avatarWrapStyle(): ViewStyle {
      return { alignItems: "center", justifyContent: "center", flexShrink: 0 };
    },
    get authorStyle(): TextStyle {
      return {
        fontSize: m.text.sm,
        fontWeight: 500,
        lineHeight: smLine,
        color: toneColor("tone-ink-secondary"),
      };
    },
    /** User bubble: max-w-xl, 22pt radius, subtle fill, 16/10pt padding. */
    get userBubbleStyle(): ViewStyle {
      return {
        maxWidth: CHAT_MESSAGE_MAX_WIDTH,
        borderRadius: m.radii.xl,
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: 16,
        paddingVertical: 10,
      };
    },
    get userBubbleTextStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 400,
        lineHeight: baseLine,
        color: toneColor("tone-ink"),
      };
    },
    /** User footer: end-aligned wrapping row, 4pt padding, 8pt gap. */
    get userFooterStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: 8,
        paddingHorizontal: 4,
      };
    },
    /** Assistant meta slot: full-width 8pt-gap column. */
    get metaStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        gap: 8,
      };
    },
    /** Assistant content column. */
    get contentStyle(): ViewStyle {
      return { width: "100%", minWidth: 0 };
    },
    get assistantTextStyle(): TextStyle {
      return {
        fontSize: m.text.base,
        fontWeight: 400,
        lineHeight: answerLine,
        color: toneColor("tone-ink"),
      };
    },
    /** Inline streaming caret: 1.5 × 1.05em ink bar, 4pt start margin, −0.15em baseline shift. */
    get caretStyle(): ViewStyle {
      return {
        width: 1.5,
        height: caretHeight,
        borderRadius: 1,
        backgroundColor: toneColor("tone-ink"),
        marginStart: 4,
        verticalAlign: -(m.text.base * 0.15),
      };
    },
    /** Block wrapper for the caret after non-string JSX content. */
    get caretWrapStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        height: answerLine,
      };
    },
    get abortedWrapStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center" };
    },
    /** Error alert body row: error copy grows, retry sits at the end. */
    get errorRowStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      };
    },
    get errorTextStyle(): TextStyle {
      return {
        fontSize: m.text.caption,
        fontWeight: 400,
        lineHeight: m.text.caption * m.leadingBody,
        color: toneColor("tone-ink-secondary"),
        flexShrink: 1,
        minWidth: 0,
      };
    },
    get citationsStyle(): ViewStyle {
      return { paddingTop: 2 };
    },
    /** Assistant footer: wrapping row, 8pt gap, 2pt top padding. */
    get assistantFooterStyle(): ViewStyle {
      return {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        paddingTop: 2,
      };
    },
    get actionsSlotStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 6 };
    },
    get timestampStyle(): TextStyle {
      return timestampText();
    },
    /** Assistant timestamp sits at the far end of the footer. */
    get assistantTimestampStyle(): TextStyle {
      return {
        ...timestampText(),
        marginStart: "auto",
      };
    },
  };
}
