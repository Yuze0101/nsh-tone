/**
 * Chat thread look: Tone UI's conversation stream with smart stick-to-bottom
 * (`surface` panel, `radii.xl` (22) corners, 1pt `tone-border`, clipped,
 * internally scrolling a 740pt-max centred column with 16pt padding and 20pt
 * gaps).
 *
 * Messages are right-aligned user bubbles (`subtle` fill, 22pt corners,
 * 16×10pt padding, 85% max width) and full-width assistant text (15pt ink);
 * both carry an optional 13pt muted author/timestamp header (4pt side
 * padding), an optional assistant meta slot (8pt gaps), optional aborted
 * neutral badge / destructive error alert (8pt top margin) and an optional
 * streaming strip (12pt spinner + 13pt/500 accent-ink "Generating…" label
 * and a 28pt outlined "Stop generating" button with an 8pt stop block).
 * System notices are centred 13pt muted chips (`subtle` fill, 6pt corners).
 * Assistant footers (6pt gaps, 2pt top margin): 24pt round branch arrows
 * around a mono 13pt `current / total` counter, ghost Copy, 28pt thumbs
 * up/down toggles (success-soft/success-ink or danger-soft/danger-ink while
 * pressed) and a 28pt ghost "Regenerate" button with a `refresh-cw` glyph.
 * An unpinned thread floats a glass "Jump to latest" pill (14pt from the
 * bottom, 14×6pt padding, 6pt gaps) over the scroll area.
 */
import type { JSX, TextStyle, ViewStyle } from "nsh";
import {
  focusRing,
  read,
  toneColor,
  transitionStyle,
  useLookAxis,
  type Live,
} from "./common";
import { TONE_DURATIONS } from "../motion";
import type { ToneDensity } from "../theme";
import { isChineseLocale } from "./mobile-search-bar";
import { glassSurfaceLook } from "./surface";

export type ToneChatFeedback = "up" | "down" | null;
export type ToneChatRole = "user" | "assistant" | "system";
export type ToneChatThreadStatus = "normal" | "error" | "aborted";

export interface ToneMessageBranch {
  current: number;
  total: number;
  onPrev?: () => void;
  onNext?: () => void;
  onChange?: (nextIndex: number) => void;
}

export interface ToneChatThreadMessage {
  id: string;
  role: ToneChatRole;
  author?: string;
  timestamp?: string;
  content: JSX.Element | string;
  copyText?: string;
  streaming?: boolean;
  status?: ToneChatThreadStatus;
  error?: string;
  branch?: ToneMessageBranch;
  feedback?: ToneChatFeedback;
  onFeedback?: (value: ToneChatFeedback) => void;
  onRegenerate?: () => void;
  actions?: JSX.Element;
  meta?: JSX.Element;
}

export interface ToneChatThreadCopy {
  startConversation: string;
  generating: string;
  stopGenerating: string;
  stopped: string;
  generationFailed: string;
  jumpToLatest: string;
  copy: string;
  copied: string;
  helpful: string;
  notHelpful: string;
  regenerate: string;
  branchGroupAria: string;
  previousBranch: string;
  nextBranch: string;
  assistantGenerating: string;
}

/** Density tier for thread rhythm: `compact` tight chat, `default` Tone thread, `spacious` airy. */
export type ToneChatThreadDensity = ToneDensity;

export interface ChatThreadDensityMetrics {
  contentGap: number;
  padX: number;
  padY: number;
  emptyPadY: number;
  msgGap: number;
  metaGap: number;
  metaPadX: number;
  systemPadX: number;
  systemPadY: number;
  noticeMarginTop: number;
  streamingMarginTop: number;
  footerMarginTop: number;
  footerGap: number;
  metaSlotGap: number;
  userPadX: number;
  userPadY: number;
}

/** Spacing presets per density tier (default matches the Tone constants). */
export const CHAT_THREAD_DENSITY: Record<ToneDensity, ChatThreadDensityMetrics> = {
  compact: {
    contentGap: 12,
    padX: 14,
    padY: 10,
    emptyPadY: 24,
    msgGap: 4,
    metaGap: 6,
    metaPadX: 2,
    systemPadX: 10,
    systemPadY: 3,
    noticeMarginTop: 6,
    streamingMarginTop: 4,
    footerMarginTop: 1,
    footerGap: 4,
    metaSlotGap: 4,
    userPadX: 14,
    userPadY: 8,
  },
  default: {
    contentGap: 20,
    padX: 16,
    padY: 16,
    emptyPadY: 48,
    msgGap: 6,
    metaGap: 8,
    metaPadX: 4,
    systemPadX: 12,
    systemPadY: 4,
    noticeMarginTop: 8,
    streamingMarginTop: 8,
    footerMarginTop: 2,
    footerGap: 6,
    metaSlotGap: 8,
    userPadX: 16,
    userPadY: 10,
  },
  spacious: {
    contentGap: 24,
    padX: 20,
    padY: 20,
    emptyPadY: 56,
    msgGap: 8,
    metaGap: 10,
    metaPadX: 6,
    systemPadX: 14,
    systemPadY: 5,
    noticeMarginTop: 10,
    streamingMarginTop: 10,
    footerMarginTop: 4,
    footerGap: 8,
    metaSlotGap: 10,
    userPadX: 18,
    userPadY: 12,
  },
};

/** Normalizes the density tier (unknown values fall back to `default`). */
export function resolveChatThreadDensity(density?: string | null): ToneDensity {
  return density === "compact" || density === "spacious" ? density : "default";
}

/** Resolves the thread spacing preset for a density tier. */
export function chatThreadDensityMetrics(density?: string | null): ChatThreadDensityMetrics {
  return CHAT_THREAD_DENSITY[resolveChatThreadDensity(density)];
}

export interface ChatThreadLookOptions {
  style?: Live<ViewStyle | undefined>;
  /** Density tier; defaults to the scope density axis. */
  density?: Live<ToneChatThreadDensity | undefined>;
}

/** Centred content column cap (`max-w-[740px]`). */
export const CHAT_THREAD_MAX_WIDTH = 740;
/** Scroll content horizontal padding (`px-4`). */
export const CHAT_THREAD_PAD_X = 16;
/** Scroll content vertical padding (`py-4`). */
export const CHAT_THREAD_PAD_Y = 16;
/** Gap between messages (`gap-5`). */
export const CHAT_THREAD_CONTENT_GAP = 20;
/** Empty-state vertical padding (`py-12`). */
export const CHAT_THREAD_EMPTY_PAD_Y = 48;
/** Gap inside a message (`gap-1.5`). */
export const CHAT_THREAD_MSG_GAP = 6;
/** Gap in the author/timestamp header (`gap-2`). */
export const CHAT_THREAD_META_GAP = 8;
/** Header horizontal padding (`px-1`). */
export const CHAT_THREAD_META_PAD_X = 4;
/** Max width of a user bubble (`max-w-[85%]`). */
export const CHAT_THREAD_USER_MAX_WIDTH = "85%";
/** User bubble horizontal padding (`px-4`). */
export const CHAT_THREAD_USER_PAD_X = 16;
/** User bubble vertical padding (`py-2.5`). */
export const CHAT_THREAD_USER_PAD_Y = 10;
/** System chip horizontal padding (`px-3`). */
export const CHAT_THREAD_SYSTEM_PAD_X = 12;
/** System chip vertical padding (`py-1`). */
export const CHAT_THREAD_SYSTEM_PAD_Y = 4;
/** System chip corner radius (`rounded-sm`). */
export const CHAT_THREAD_SYSTEM_RADIUS = 6;
/** Footer top margin (`mt-0.5`). */
export const CHAT_THREAD_FOOTER_MARGIN_TOP = 2;
/** Footer gap (`gap-1.5`). */
export const CHAT_THREAD_FOOTER_GAP = 6;
/** Branch arrow glyph size (`ChevronLeft/Right size={12}`). */
export const CHAT_THREAD_BRANCH_GLYPH = 12;
/** Branch arrow button diameter (`h-6 w-6`). */
export const CHAT_THREAD_BRANCH_BUTTON = 24;
/** Feedback button diameter (`h-7 w-7`). */
export const CHAT_THREAD_ACTION_BUTTON = 28;
/** Feedback button radius (`rounded-md`). */
export const CHAT_THREAD_ACTION_RADIUS = 10;
/** Feedback glyph size (`ThumbsUp/Down size={13}`). */
export const CHAT_THREAD_ACTION_GLYPH = 13;
/** Regenerate button height (`h-7`). */
export const CHAT_THREAD_REGENERATE_HEIGHT = 28;
/** Regenerate horizontal padding (`px-2`). */
export const CHAT_THREAD_REGENERATE_PAD_X = 8;
/** Regenerate glyph size (`RotateCcw size={12}`). */
export const CHAT_THREAD_REGENERATE_GLYPH = 12;
/** Streaming strip top margin (`mt-2`). */
export const CHAT_THREAD_STREAMING_MARGIN_TOP = 8;
/** Streaming strip gap (`gap-2`). */
export const CHAT_THREAD_STREAMING_GAP = 8;
/** Generating spinner size (`h-3 w-3`). */
export const CHAT_THREAD_SPINNER_SIZE = 12;
/** Generating label gap (`gap-1.5`). */
export const CHAT_THREAD_GENERATING_GAP = 6;
/** Stop button height (`h-7`). */
export const CHAT_THREAD_STOP_HEIGHT = 28;
/** Stop button radius (`rounded-md`). */
export const CHAT_THREAD_STOP_RADIUS = 10;
/** Stop button horizontal padding (`px-2.5`). */
export const CHAT_THREAD_STOP_PAD_X = 10;
/** Stop button gap (`gap-1`). */
export const CHAT_THREAD_STOP_GAP = 4;
/** Stop block size (filled `Square size={9}`). */
export const CHAT_THREAD_STOP_BLOCK = 8;
/** Aborted badge / error alert top margin (`mt-2`). */
export const CHAT_THREAD_NOTICE_MARGIN_TOP = 8;
/** Jump pill bottom offset (`bottom-3.5`). */
export const CHAT_THREAD_JUMP_BOTTOM = 14;
/** Jump layer horizontal padding (`px-4`). */
export const CHAT_THREAD_JUMP_PAD_X = 16;
/** Jump pill button horizontal padding (`px-3.5`). */
export const CHAT_THREAD_JUMP_PILL_PAD_X = 14;
/** Jump pill button vertical padding (`py-1.5`). */
export const CHAT_THREAD_JUMP_PILL_PAD_Y = 6;
/** Jump pill button gap (`gap-1.5`). */
export const CHAT_THREAD_JUMP_GAP = 6;
/** Jump arrow glyph size (`ArrowDown size={13}`). */
export const CHAT_THREAD_JUMP_ARROW = 13;
/** Default distance from bottom before auto-stick pauses. */
export const CHAT_THREAD_STICK_THRESHOLD = 64;
/** Live-region box size (visually hidden). */
export const CHAT_THREAD_LIVE_SIZE = 1;
/** Disabled branch arrow opacity (`disabled:opacity-35`). */
export const CHAT_THREAD_BRANCH_DISABLED_OPACITY = 0.35;

const CHAT_THREAD_MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

/** Localized copy: `zh*` → Chinese, otherwise English. */
export function resolveChatThreadCopy(locale?: string): ToneChatThreadCopy {
  if (isChineseLocale(locale)) {
    return {
      startConversation: "开始一段新对话",
      generating: "正在生成…",
      stopGenerating: "停止生成",
      stopped: "已中止生成",
      generationFailed: "生成失败，请重试。",
      jumpToLatest: "回到底部",
      copy: "复制",
      copied: "已复制",
      helpful: "有帮助",
      notHelpful: "无帮助",
      regenerate: "重新生成",
      branchGroupAria: "消息分支版本",
      previousBranch: "上一版本",
      nextBranch: "下一版本",
      assistantGenerating: "助手正在生成回复",
    };
  }
  return {
    startConversation: "Start a new conversation",
    generating: "Generating…",
    stopGenerating: "Stop generating",
    stopped: "Generation stopped",
    generationFailed: "Generation failed. Please retry.",
    jumpToLatest: "Jump to latest",
    copy: "Copy",
    copied: "Copied",
    helpful: "Helpful",
    notHelpful: "Not helpful",
    regenerate: "Regenerate",
    branchGroupAria: "Message branch versions",
    previousBranch: "Previous branch",
    nextBranch: "Next branch",
    assistantGenerating: "Assistant is generating a response",
  };
}

/** Stop button label: explicit `stopLabel` wins over the localized default. */
export function resolveChatThreadStopLabel(stopLabel: string | undefined, locale?: string): string {
  return stopLabel ?? resolveChatThreadCopy(locale).stopGenerating;
}

/** Whether a message shows its streaming strip: own flag, or thread streaming on the last assistant message. */
export function isChatMessageStreaming(
  message: Pick<ToneChatThreadMessage, "role" | "streaming">,
  threadStreaming: boolean,
  isLast: boolean,
): boolean {
  return Boolean(message.streaming) || (threadStreaming && message.role === "assistant" && isLast);
}

/** Effective feedback value: explicit message prop, else the thread's internal map, else `null`. */
export function resolveChatMessageFeedback(
  message: Pick<ToneChatThreadMessage, "id" | "feedback">,
  internalFeedback: Readonly<Record<string, ToneChatFeedback>>,
): ToneChatFeedback {
  if (message.feedback !== undefined) return message.feedback;
  return internalFeedback[message.id] ?? null;
}

/** Feedback toggle: pressing the active choice clears it, otherwise selects it. */
export function toggleChatFeedback(current: ToneChatFeedback, target: "up" | "down"): ToneChatFeedback {
  return current === target ? null : target;
}

/** Whether the message footer renders (branches always; assistant actions when not streaming). */
export function showChatMessageFooter(
  message: Pick<ToneChatThreadMessage, "role" | "copyText" | "actions" | "branch">,
  messageStreaming: boolean,
  canFeedback: boolean,
  canRegenerate: boolean,
): boolean {
  if (message.role === "system" || messageStreaming) return false;
  if (message.branch) return true;
  if (message.role === "user") return false;
  return Boolean(message.copyText) || canRegenerate || canFeedback || Boolean(message.actions);
}

/** Distance from the bottom of the scroll content (clamped at 0). */
export function chatThreadDistance(
  contentHeight: number,
  offsetY: number,
  viewportHeight: number,
): number {
  const c = Number.isFinite(contentHeight) ? contentHeight : 0;
  const o = Number.isFinite(offsetY) ? offsetY : 0;
  const v = Number.isFinite(viewportHeight) ? viewportHeight : 0;
  return Math.max(0, c - o - v);
}

/** Pinned when the distance from the bottom is within the stick threshold. */
export function isChatThreadPinned(distance: number, stickThreshold: number): boolean {
  const threshold = Number.isFinite(stickThreshold) ? stickThreshold : CHAT_THREAD_STICK_THRESHOLD;
  return distance <= threshold;
}

/** Whether an upward scroll past 2pt with more than 4pt of content left unpins immediately. */
export function shouldChatThreadUnpin(
  prevOffset: number,
  nextOffset: number,
  distance: number,
): boolean {
  return nextOffset < prevOffset - 2 && distance > 4;
}

/** Branch counter label: `current / total`. */
export function formatChatBranchLabel(current: number, total: number): string {
  return `${current} / ${total}`;
}

/** Reactive chat thread look. */
export function chatThreadLook(options: ChatThreadLookOptions = {}) {
  const axis = useLookAxis();
  const m = axis.metrics;
  const density = (): ToneDensity => resolveChatThreadDensity(read(options.density) ?? m().density);
  const d = () => chatThreadDensityMetrics(density());
  const extra = () => read(options.style) ?? {};
  const micro = TONE_DURATIONS.micro ?? 110;
  const sm = () => m().text.sm ?? 13;
  const caption = () => m().text.caption ?? 14;
  const base = () => m().text.base ?? 15;
  const smLine = () => sm() * 1.5;
  const captionLine = () => Math.round(caption() * 1.5);
  const baseLine = () => base() * 1.5;
  const radii = () => m().radii;

  return {
    get rootStyle(): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        minHeight: 0,
        borderRadius: radii().xl,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-surface"),
        overflow: "hidden",
        ...extra(),
      };
    },
    get liveRegionStyle(): ViewStyle {
      return {
        position: "absolute",
        top: 0,
        left: 0,
        width: CHAT_THREAD_LIVE_SIZE,
        height: CHAT_THREAD_LIVE_SIZE,
        opacity: 0,
        overflow: "hidden",
        pointerEvents: "none",
      };
    },
    get scrollStyle(): ViewStyle {
      return { flexGrow: 1, flexShrink: 1, minHeight: 0, width: "100%" };
    },
    get contentStyle(): ViewStyle {
      return {
        width: "100%",
        maxWidth: CHAT_THREAD_MAX_WIDTH,
        alignSelf: "center",
        flexDirection: "column",
        gap: d().contentGap,
        paddingHorizontal: d().padX,
        paddingVertical: d().padY,
        minWidth: 0,
      };
    },
    get emptyWrapStyle(): ViewStyle {
      return { paddingVertical: d().emptyPadY, alignItems: "center" };
    },
    get emptyTextStyle(): TextStyle {
      return {
        fontSize: caption(),
        lineHeight: captionLine(),
        color: toneColor("tone-ink-muted"),
        textAlign: "center",
      };
    },
    get systemRowStyle(): ViewStyle {
      return { flexDirection: "row", justifyContent: "center" };
    },
    get systemBubbleStyle(): ViewStyle {
      return {
        borderRadius: radii().sm,
        borderWidth: 1,
        borderColor: toneColor("tone-border-subtle"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: d().systemPadX,
        paddingVertical: d().systemPadY,
      };
    },
    get systemTextStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor("tone-ink-muted"),
      };
    },
    messageStyle(role: ToneChatRole): ViewStyle {
      return {
        width: "100%",
        flexDirection: "column",
        gap: d().msgGap,
        alignItems: role === "user" ? "flex-end" : "flex-start",
        minWidth: 0,
      };
    },
    get headerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: d().metaGap,
        paddingHorizontal: d().metaPadX,
      };
    },
    get authorStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-ink-secondary"),
      };
    },
    get timestampStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-muted"),
      };
    },
    get metaSlotStyle(): ViewStyle {
      return { width: "100%", gap: d().metaSlotGap };
    },
    /** Base message text: 15pt ink on 1.5 leading. */
    get messageTextStyle(): TextStyle {
      return {
        fontSize: base(),
        lineHeight: baseLine(),
        color: toneColor("tone-ink"),
      };
    },
    bubbleStyle(role: "user" | "assistant"): ViewStyle {
      if (role === "user") {
        return {
          maxWidth: CHAT_THREAD_USER_MAX_WIDTH,
          borderRadius: radii().xl,
          backgroundColor: toneColor("tone-bg-subtle"),
          paddingHorizontal: d().userPadX,
          paddingVertical: d().userPadY,
        };
      }
      return { width: "100%" };
    },
    get abortedWrapStyle(): ViewStyle {
      return { marginTop: d().noticeMarginTop, alignItems: "flex-start" };
    },
    get errorWrapStyle(): ViewStyle {
      return { marginTop: d().noticeMarginTop };
    },
    get streamingWrapStyle(): ViewStyle {
      return {
        marginTop: d().streamingMarginTop,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: CHAT_THREAD_STREAMING_GAP,
      };
    },
    get streamingInnerStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: CHAT_THREAD_GENERATING_GAP,
      };
    },
    get spinnerWrapStyle(): ViewStyle {
      return {
        width: CHAT_THREAD_SPINNER_SIZE,
        height: CHAT_THREAD_SPINNER_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get generatingLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-accent-ink"),
      };
    },
    get stopButtonStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: CHAT_THREAD_STOP_GAP,
        height: CHAT_THREAD_STOP_HEIGHT,
        borderRadius: CHAT_THREAD_STOP_RADIUS,
        borderWidth: 1,
        borderColor: toneColor("tone-border"),
        backgroundColor: toneColor("tone-bg-subtle"),
        paddingHorizontal: CHAT_THREAD_STOP_PAD_X,
        ...transitionStyle(axis, "border-color, background-color", { durationMs: micro }),
      };
    },
    get stopButtonHoverStyle(): ViewStyle {
      return { borderColor: toneColor("tone-border-hover") };
    },
    get stopButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    stopTextStyle(hovered: boolean): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
      };
    },
    stopBlockStyle(hovered: boolean): ViewStyle {
      return {
        width: CHAT_THREAD_STOP_BLOCK,
        height: CHAT_THREAD_STOP_BLOCK,
        borderRadius: 2,
        backgroundColor: toneColor(hovered ? "tone-ink" : "tone-ink-secondary"),
      };
    },
    get footerStyle(): ViewStyle {
      return {
        marginTop: d().footerMarginTop,
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: d().footerGap,
      };
    },
    get branchGroupStyle(): ViewStyle {
      return { flexDirection: "row", alignItems: "center", gap: 2 };
    },
    branchButtonStyle(disabled: boolean): ViewStyle {
      return {
        width: CHAT_THREAD_BRANCH_BUTTON,
        height: CHAT_THREAD_BRANCH_BUTTON,
        borderRadius: CHAT_THREAD_BRANCH_BUTTON / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: toneColor("transparent"),
        opacity: disabled ? CHAT_THREAD_BRANCH_DISABLED_OPACITY : 1,
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    get branchButtonHoverStyle(): ViewStyle {
      return { backgroundColor: toneColor("tone-bg-hover") };
    },
    get branchButtonFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    branchGlyphTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-secondary");
    },
    get branchLabelStyle(): TextStyle {
      return {
        fontFamily: CHAT_THREAD_MONO_FONT,
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        fontVariant: ["tabular-nums"],
        color: toneColor("tone-ink-secondary"),
        paddingHorizontal: 4,
      };
    },
    feedbackButtonStyle(active: boolean, kind: "up" | "down", hovered: boolean): ViewStyle {
      const bg = active
        ? toneColor(kind === "up" ? "tone-success-soft" : "tone-danger-soft")
        : hovered
          ? toneColor("tone-bg-hover")
          : toneColor("transparent");
      return {
        width: CHAT_THREAD_ACTION_BUTTON,
        height: CHAT_THREAD_ACTION_BUTTON,
        borderRadius: CHAT_THREAD_ACTION_RADIUS,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: bg,
        ...transitionStyle(axis, "background-color, color", { durationMs: micro }),
      };
    },
    get feedbackFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    feedbackIconTint(active: boolean, kind: "up" | "down", hovered: boolean): string {
      if (active) {
        return toneColor(kind === "up" ? "tone-success-ink" : "tone-danger-ink");
      }
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    regenerateButtonStyle(hovered: boolean): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: CHAT_THREAD_STOP_GAP,
        height: CHAT_THREAD_REGENERATE_HEIGHT,
        borderRadius: CHAT_THREAD_ACTION_RADIUS,
        paddingHorizontal: CHAT_THREAD_REGENERATE_PAD_X,
        backgroundColor: hovered ? toneColor("tone-bg-hover") : toneColor("transparent"),
        ...transitionStyle(axis, "background-color", { durationMs: micro }),
      };
    },
    regenerateTextStyle(hovered: boolean): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        color: toneColor(hovered ? "tone-ink" : "tone-ink-muted"),
      };
    },
    regenerateIconTint(hovered: boolean): string {
      return toneColor(hovered ? "tone-ink" : "tone-ink-muted");
    },
    get regenerateFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get jumpWrapStyle(): ViewStyle {
      return {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: CHAT_THREAD_JUMP_BOTTOM,
        zIndex: 10,
        alignItems: "center",
        paddingHorizontal: CHAT_THREAD_JUMP_PAD_X,
        pointerEvents: "box-none",
      };
    },
    get jumpPillStyle(): ViewStyle {
      return {
        ...glassSurfaceLook("pill"),
        borderWidth: 1,
        borderRadius: 9999,
        borderCurve: "continuous",
        flexDirection: "row",
        alignItems: "center",
      };
    },
    get jumpButtonStyle(): ViewStyle {
      return {
        flexDirection: "row",
        alignItems: "center",
        gap: CHAT_THREAD_JUMP_GAP,
        borderRadius: 9999,
        paddingHorizontal: CHAT_THREAD_JUMP_PILL_PAD_X,
        paddingVertical: CHAT_THREAD_JUMP_PILL_PAD_Y,
      };
    },
    get jumpFocusVisibleStyle(): ViewStyle {
      return { boxShadow: focusRing() };
    },
    get jumpLabelStyle(): TextStyle {
      return {
        fontSize: sm(),
        lineHeight: smLine(),
        fontWeight: 500,
        color: toneColor("tone-ink"),
      };
    },
    get jumpSpinnerWrapStyle(): ViewStyle {
      return {
        width: CHAT_THREAD_SPINNER_SIZE,
        height: CHAT_THREAD_SPINNER_SIZE,
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      };
    },
    get ink(): string {
      return toneColor("tone-ink");
    },
    get secondaryInk(): string {
      return toneColor("tone-ink-secondary");
    },
    get mutedInk(): string {
      return toneColor("tone-ink-muted");
    },
    get accentInk(): string {
      return toneColor("tone-accent-ink");
    },
  };
}
