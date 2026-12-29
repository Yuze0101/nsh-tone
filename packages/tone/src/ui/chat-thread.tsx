/**
 * ToneChatThread — Tone UI's conversation stream with smart stick-to-bottom
 * on NSH Views, `nsh` Scroll, `nsh/base` Button, ToneBadge, ToneAlert,
 * ToneCopyButton, ToneSpinner, ToneIcon and `signal` (bucket B).
 *
 * A `surface` panel (22pt corners, 1pt `tone-border`, clipped) wrapping a
 * vertical `Scroll` (role log) whose 740pt-max centred column (16pt padding,
 * 20pt gaps) renders centred system chips, right-aligned user bubbles and
 * full-width assistant turns with author/timestamp headers, meta slots,
 * aborted/error notices, streaming strips ("Generating…" + Stop button when
 * `onStop` is set) and footers (branch switcher, Copy, thumbs up/down,
 * Regenerate, custom actions). While pinned to the bottom (within
 * `stickThreshold`), new content and streaming growth keep the view at the
 * end; an upward scroll unpins and floats a glass "Jump to latest" pill.
 *
 * NSH deviations are documented in `docs-site/src/content/api/chat-thread.*.md`:
 * message enter/exit motion and the pill transition are instant, the
 * streaming shimmer label is static accent-ink, wheel/touch gestures are
 * inferred from scroll offsets (no onWheel/onTouch handlers), programmatic
 * smooth scrolling uses NSH `Scroll` animation, and `className` / `class` /
 * `scrollClassName` / `testID` / `style` are NSH additions.
 */
import {
  cleanup,
  effect,
  locale as nshLocale,
  reduceMotion,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ScrollEvent,
  type ScrollRef,
  type ViewStyle,
} from "nsh";
import { Button } from "nsh/base";
import {
  chatThreadDistance,
  chatThreadLook,
  formatChatBranchLabel,
  isChatMessageStreaming,
  isChatThreadPinned,
  resolveChatMessageFeedback,
  resolveChatThreadCopy,
  resolveChatThreadStopLabel,
  showChatMessageFooter,
  toggleChatFeedback,
  type ToneChatFeedback,
  type ToneChatThreadDensity,
  type ToneChatThreadMessage,
  type ToneMessageBranch,
} from "../looks";
import { TONE_ICON_STROKE, ToneIcon } from "../icons";
import { ToneAlert } from "./alert";
import { ToneBadge } from "./badge";
import { ToneCopyButton } from "./copy-button";
import { ToneSpinner } from "./spinner";

export {
  CHAT_THREAD_ACTION_BUTTON,
  CHAT_THREAD_ACTION_GLYPH,
  CHAT_THREAD_DENSITY,
  CHAT_THREAD_ACTION_RADIUS,
  CHAT_THREAD_BRANCH_BUTTON,
  CHAT_THREAD_BRANCH_DISABLED_OPACITY,
  CHAT_THREAD_BRANCH_GLYPH,
  CHAT_THREAD_CONTENT_GAP,
  CHAT_THREAD_EMPTY_PAD_Y,
  CHAT_THREAD_FOOTER_GAP,
  CHAT_THREAD_FOOTER_MARGIN_TOP,
  CHAT_THREAD_GENERATING_GAP,
  CHAT_THREAD_JUMP_ARROW,
  CHAT_THREAD_JUMP_BOTTOM,
  CHAT_THREAD_JUMP_GAP,
  CHAT_THREAD_JUMP_PAD_X,
  CHAT_THREAD_JUMP_PILL_PAD_X,
  CHAT_THREAD_JUMP_PILL_PAD_Y,
  CHAT_THREAD_LIVE_SIZE,
  CHAT_THREAD_MAX_WIDTH,
  CHAT_THREAD_META_GAP,
  CHAT_THREAD_META_PAD_X,
  CHAT_THREAD_MSG_GAP,
  CHAT_THREAD_NOTICE_MARGIN_TOP,
  CHAT_THREAD_PAD_X,
  CHAT_THREAD_PAD_Y,
  CHAT_THREAD_REGENERATE_GLYPH,
  CHAT_THREAD_REGENERATE_HEIGHT,
  CHAT_THREAD_REGENERATE_PAD_X,
  CHAT_THREAD_SPINNER_SIZE,
  CHAT_THREAD_STICK_THRESHOLD,
  CHAT_THREAD_STOP_BLOCK,
  CHAT_THREAD_STOP_GAP,
  CHAT_THREAD_STOP_HEIGHT,
  CHAT_THREAD_STOP_PAD_X,
  CHAT_THREAD_STOP_RADIUS,
  CHAT_THREAD_STREAMING_GAP,
  CHAT_THREAD_STREAMING_MARGIN_TOP,
  CHAT_THREAD_SYSTEM_PAD_X,
  CHAT_THREAD_SYSTEM_PAD_Y,
  CHAT_THREAD_SYSTEM_RADIUS,
  CHAT_THREAD_USER_MAX_WIDTH,
  CHAT_THREAD_USER_PAD_X,
  CHAT_THREAD_USER_PAD_Y,
  chatThreadDensityMetrics,
  chatThreadDistance,
  chatThreadLook,
  formatChatBranchLabel,
  isChatMessageStreaming,
  isChatThreadPinned,
  resolveChatMessageFeedback,
  resolveChatThreadCopy,
  resolveChatThreadDensity,
  resolveChatThreadStopLabel,
  shouldChatThreadUnpin,
  showChatMessageFooter,
  toggleChatFeedback,
} from "../looks";
export type {
  ChatThreadDensityMetrics,
  ChatThreadLookOptions,
  ToneChatFeedback,
  ToneChatThreadDensity,
  ToneChatThreadStatus,
  ToneChatRole,
  ToneChatThreadCopy,
  ToneChatThreadMessage,
  ToneMessageBranch,
} from "../looks";

export interface ToneChatThreadProps {
  /** Ordered thread messages. */
  messages: ReadonlyArray<ToneChatThreadMessage>;
  /** A generation is streaming: sticks to bottom while pinned, marks the last assistant turn as streaming. */
  streaming?: boolean;
  /** When set, the streaming strip shows a Stop button calling it. */
  onStop?: () => void;
  /** Custom stop button label; defaults to "Stop generating" / "停止生成". */
  stopLabel?: string;
  /** Distance from the bottom (default 64) within which the view stays pinned. */
  stickThreshold?: number;
  /** Custom empty-state content (default "Start a new conversation" / "开始一段新对话"). */
  emptyState?: JSX.Element;
  /** Optional content rendered at the top of the scroll column before the messages (e.g. a "Show earlier" control). */
  leading?: JSX.Element;
  /** Called with the message id and the next feedback value when a thumb toggles. */
  onFeedback?: (messageId: string, value: ToneChatFeedback) => void;
  /** Called with the message id when an assistant turn's Regenerate button is pressed. */
  onRegenerate?: (messageId: string) => void;
  /** Called with the vertical scroll offset whenever the thread scrolls. */
  onScroll?: (offsetY: number) => void;
  /** Copy locale (`zh*` → Chinese); defaults to NSH `locale()`. */
  locale?: string;
  /** Density tier: `compact` tight chat spacing, `default` Tone thread, `spacious` airy (defaults to the scope density axis). */
  density?: ToneChatThreadDensity;
  /** Extra classes for the panel. */
  className?: string;
  /** Extra classes for the panel (alias of `className`). */
  class?: string;
  /** Extra classes for the scroll area. */
  scrollClassName?: string;
  /** Root testID; slot suffixes listed in the API docs. */
  testID?: string;
  /** Extra root style merged over the panel (e.g. `{ height: 340 }`). */
  style?: ViewStyle;
  /** Extra style merged over the scroll area. */
  scrollStyle?: ViewStyle;
  /** Extra style merged over the content column (e.g. `{ paddingTop: 96 }`). */
  contentStyle?: ViewStyle;
  /** Identifier that resets scroll pinning and message feedback when it changes (e.g. the active thread id). */
  resetKey?: string | number;
}

const EMPTY_FEEDBACK: Record<string, ToneChatFeedback> = {};

/**
 * ToneChatThread: conversation stream with auto-stick scrolling, message
 * branches, copy/feedback/regenerate footers, streaming strips and a
 * jump-to-latest pill.
 */
export function ToneChatThread(props: ToneChatThreadProps): JSX.Element {
  let scrollRef: ScrollRef | undefined;
  let lastOffset = 0;
  let programmatic = false;
  let programmaticTimer: ReturnType<typeof setTimeout> | undefined;
  let resetKey = props.resetKey;
  let layoutKey = props.resetKey;
  let pendingReset = false;
  const threshold = Number.isFinite(props.stickThreshold)
    ? Number(props.stickThreshold)
    : 64;

  // Pinned state is stored with the thread it belongs to, so a new resetKey
  // starts pinned (at its latest message) even before any layout callback.
  const pinnedState = signal<{ key: string | number | undefined; value: boolean }>({
    key: props.resetKey,
    value: true,
  });
  const isPinned = (): boolean => {
    const state = pinnedState();
    return state.key === props.resetKey ? state.value : true;
  };
  const setPinned = (value: boolean): void => {
    const state = pinnedState();
    if (state.key === props.resetKey && state.value === value) return;
    pinnedState.set({ key: props.resetKey, value });
  };
  const contentHeight = signal(0);
  const viewportHeight = signal(0);
  const feedbackState = signal<{
    key: string | number | undefined;
    value: Record<string, ToneChatFeedback>;
  }>({ key: props.resetKey, value: EMPTY_FEEDBACK });
  const internalFeedback = (): Record<string, ToneChatFeedback> =>
    feedbackState().key === props.resetKey ? feedbackState().value : EMPTY_FEEDBACK;
  const hoveredStop = signal(false);
  const hoveredBranch = signal<string | null>(null);
  const hoveredFeedback = signal<string | null>(null);
  const hoveredRegenerate = signal<string | null>(null);

  const look = chatThreadLook({ style: () => props.style, density: () => props.density });
  const base = (suffix: string) => (props.testID ? `${props.testID}-${suffix}` : undefined);
  const resolvedLocale = (): string => String(props.locale ?? nshLocale() ?? "en");
  const copy = () => resolveChatThreadCopy(resolvedLocale());
  const stopLabel = () => resolveChatThreadStopLabel(props.stopLabel, resolvedLocale());

  const clearProgrammatic = () => {
    programmatic = false;
    if (programmaticTimer !== undefined) {
      clearTimeout(programmaticTimer);
      programmaticTimer = undefined;
    }
  };
  cleanup(clearProgrammatic);

  // Switching resetKey (another thread) drops scroll momentum and re-pins so
  // the new thread opens at its latest message even if the previous one was
  // scrolled up. Runs from layout (an event handler), not a tracked effect.
  const resetLayoutForThread = () => {
    const key = props.resetKey;
    if (key === layoutKey) return;
    layoutKey = key;
    clearProgrammatic();
    lastOffset = -1;
    pendingReset = true;
    if (!isPinned()) setPinned(true);
  };

  const scrollToBottom = (smooth: boolean) => {
    const ref = scrollRef;
    if (!ref) return;
    const animated = smooth && !reduceMotion();
    const target = Math.max(0, contentHeight() - viewportHeight());
    if (animated) {
      programmatic = true;
      if (programmaticTimer !== undefined) clearTimeout(programmaticTimer);
      programmaticTimer = setTimeout(() => {
        programmatic = false;
        programmaticTimer = undefined;
      }, 700);
    } else {
      clearProgrammatic();
    }
    ref.scrollTo({ y: target, animated });
    lastOffset = target;
    if (!isPinned()) setPinned(true);
  };

  const handleScroll = (e: ScrollEvent) => {
    const nextOffset = e.offset.y;
    const nextContent = e.contentSize.height;
    const nextViewport = e.size.height;
    props.onScroll?.(nextOffset);
    if (nextContent !== contentHeight()) contentHeight.set(nextContent);
    if (nextViewport !== viewportHeight()) viewportHeight.set(nextViewport);
    const distance = chatThreadDistance(nextContent, nextOffset, nextViewport);
    const prevOffset = lastOffset;
    lastOffset = nextOffset;
    if (programmatic) {
      if (distance <= threshold) {
        clearProgrammatic();
        if (!isPinned()) setPinned(true);
      }
      return;
    }
    if (nextOffset < prevOffset - 2 && distance > 4) {
      if (isPinned()) setPinned(false);
      return;
    }
    const nextPinned = isChatThreadPinned(distance, threshold);
    if (isPinned() !== nextPinned) setPinned(nextPinned);
  };

  // Keep pinned threads at the bottom when content grows or messages change.
  // Switching resetKey (another thread) re-pins and jumps to the new bottom.
  effect(() => {
    const key = props.resetKey;
    if (key !== resetKey) {
      resetKey = key;
      pendingReset = true;
      clearProgrammatic();
      lastOffset = -1;
    }
    // Read the count so changes in message count re-run even at equal height.
    const count = props.messages.length;
    const threadStreaming = Boolean(props.streaming);
    const h = contentHeight();
    const v = viewportHeight();
    const stick = pendingReset || isPinned();
    if (!stick || h <= 0 || v <= 0 || count < 0 || threadStreaming === undefined) return;
    const target = Math.max(0, h - v);
    if (target === lastOffset) return;
    const ref = scrollRef;
    if (ref) {
      pendingReset = false;
      lastOffset = target;
      ref.scrollTo({ y: target, animated: false });
    }
  });

  const handleFeedbackToggle = (msg: ToneChatThreadMessage, target: "up" | "down") => {
    const current = resolveChatMessageFeedback(msg, internalFeedback());
    const next = toggleChatFeedback(current, target);
    if (msg.feedback === undefined) {
      feedbackState.set({
        key: props.resetKey,
        value: { ...internalFeedback(), [msg.id]: next },
      });
    }
    msg.onFeedback?.(next);
    props.onFeedback?.(msg.id, next);
  };

  const renderContent = (msg: ToneChatThreadMessage) => {
    if (typeof msg.content === "string") {
      return (
        <Text testID={base(`text-${msg.id}`)} style={look.messageTextStyle}>
          {msg.content}
        </Text>
      );
    }
    return msg.content;
  };

  const renderBranch = (msg: ToneChatThreadMessage, branch: ToneMessageBranch): JSX.Element => {
    const prevDisabled = branch.current <= 1;
    const nextDisabled = branch.current >= branch.total;
    const prevKey = `${msg.id}:prev`;
    const nextKey = `${msg.id}:next`;
    return (
      <View
        testID={base(`branch-${msg.id}`)}
        role="group"
        accessibilityLabel={copy().branchGroupAria}
        style={look.branchGroupStyle}
      >
        <Button
          testID={base(`branch-prev-${msg.id}`)}
          accessibilityLabel={copy().previousBranch}
          disabled={prevDisabled}
          style={look.branchButtonStyle(prevDisabled)}
          hoverStyle={look.branchButtonHoverStyle}
          focusVisibleStyle={look.branchButtonFocusVisibleStyle}
          onMouseEnter={() => hoveredBranch.set(prevKey)}
          onMouseLeave={() => {
            if (hoveredBranch() === prevKey) hoveredBranch.set(null);
          }}
          onPress={() => {
            if (!msg.branch || msg.branch.current <= 1) return;
            msg.branch.onPrev?.();
            msg.branch.onChange?.(msg.branch.current - 1);
          }}
        >
          <ToneIcon
            name="chevron-left"
            size={12}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.branchGlyphTint(hoveredBranch() === prevKey)}
          />
        </Button>
        <Text testID={base(`branch-label-${msg.id}`)} style={look.branchLabelStyle}>
          {formatChatBranchLabel(branch.current, branch.total)}
        </Text>
        <Button
          testID={base(`branch-next-${msg.id}`)}
          accessibilityLabel={copy().nextBranch}
          disabled={nextDisabled}
          style={look.branchButtonStyle(nextDisabled)}
          hoverStyle={look.branchButtonHoverStyle}
          focusVisibleStyle={look.branchButtonFocusVisibleStyle}
          onMouseEnter={() => hoveredBranch.set(nextKey)}
          onMouseLeave={() => {
            if (hoveredBranch() === nextKey) hoveredBranch.set(null);
          }}
          onPress={() => {
            if (!msg.branch || msg.branch.current >= msg.branch.total) return;
            msg.branch.onNext?.();
            msg.branch.onChange?.(msg.branch.current + 1);
          }}
        >
          <ToneIcon
            name="chevron-right"
            size={12}
            strokeWidth={TONE_ICON_STROKE}
            absoluteStrokeWidth
            tint={look.branchGlyphTint(hoveredBranch() === nextKey)}
          />
        </Button>
      </View>
    );
  };

  const renderMessage = (msg: () => ToneChatThreadMessage, idx: () => number): JSX.Element => {
    const role = msg().role;
    if (role === "system") {
      return (
        <View testID={base(`system-row-${msg().id}`)} style={look.systemRowStyle}>
          <View testID={base(`system-${msg().id}`)} style={look.systemBubbleStyle}>
            <If when={typeof msg().content === "string"}>
              {() => (
                <Text testID={base(`system-text-${msg().id}`)} style={look.systemTextStyle}>
                  {msg().content}
                </Text>
              )}
            </If>
            <If when={typeof msg().content !== "string"}>
              {() => <>{msg().content}</>}
            </If>
          </View>
        </View>
      );
    }
    const isUser = () => msg().role === "user";
    const msgStreaming = () =>
      isChatMessageStreaming(msg(), Boolean(props.streaming), idx() === props.messages.length - 1);
    const fb = () => resolveChatMessageFeedback(msg(), internalFeedback());
    const canRegenerate = () => Boolean(msg().onRegenerate || props.onRegenerate);
    const canFeedback = () => Boolean(msg().onFeedback || props.onFeedback);
    const showFooter = () =>
      showChatMessageFooter(msg(), msgStreaming(), canFeedback(), canRegenerate());
    const upKey = () => `${msg().id}:up`;
    const downKey = () => `${msg().id}:down`;
    const regenHovered = () => hoveredRegenerate() === msg().id;
    const stopHovered = () => hoveredStop();
    const stopText = () => stopLabel();

    const renderBranch = (): JSX.Element => {
      const branch = () => msg().branch as ToneMessageBranch;
      const prevDisabled = () => branch().current <= 1;
      const nextDisabled = () => branch().current >= branch().total;
      const prevKey = () => `${msg().id}:prev`;
      const nextKey = () => `${msg().id}:next`;
      return (
        <View
          testID={base(`branch-${msg().id}`)}
          role="group"
          accessibilityLabel={copy().branchGroupAria}
          style={look.branchGroupStyle}
        >
          <Button
            testID={base(`branch-prev-${msg().id}`)}
            accessibilityLabel={copy().previousBranch}
            disabled={prevDisabled()}
            style={look.branchButtonStyle(prevDisabled())}
            hoverStyle={look.branchButtonHoverStyle}
            focusVisibleStyle={look.branchButtonFocusVisibleStyle}
            onMouseEnter={() => hoveredBranch.set(prevKey())}
            onMouseLeave={() => {
              if (hoveredBranch() === prevKey()) hoveredBranch.set(null);
            }}
            onPress={() => {
              const b = msg().branch;
              if (!b || b.current <= 1) return;
              b.onPrev?.();
              b.onChange?.(b.current - 1);
            }}
          >
            <ToneIcon
              name="chevron-left"
              size={12}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.branchGlyphTint(hoveredBranch() === prevKey())}
            />
          </Button>
          <Text testID={base(`branch-label-${msg().id}`)} style={look.branchLabelStyle}>
            {formatChatBranchLabel(branch().current, branch().total)}
          </Text>
          <Button
            testID={base(`branch-next-${msg().id}`)}
            accessibilityLabel={copy().nextBranch}
            disabled={nextDisabled()}
            style={look.branchButtonStyle(nextDisabled())}
            hoverStyle={look.branchButtonHoverStyle}
            focusVisibleStyle={look.branchButtonFocusVisibleStyle}
            onMouseEnter={() => hoveredBranch.set(nextKey())}
            onMouseLeave={() => {
              if (hoveredBranch() === nextKey()) hoveredBranch.set(null);
            }}
            onPress={() => {
              const b = msg().branch;
              if (!b || b.current >= b.total) return;
              b.onNext?.();
              b.onChange?.(b.current + 1);
            }}
          >
            <ToneIcon
              name="chevron-right"
              size={12}
              strokeWidth={TONE_ICON_STROKE}
              absoluteStrokeWidth
              tint={look.branchGlyphTint(hoveredBranch() === nextKey())}
            />
          </Button>
        </View>
      );
    };

    return (
      <View testID={base(`msg-${msg().id}`)} style={look.messageStyle(msg().role)}>
        <If when={Boolean(msg().author || msg().timestamp)}>
          {() => (
            <View testID={base(`header-${msg().id}`)} style={look.headerStyle}>
              <If when={Boolean(msg().author)}>
                {() => (
                  <Text testID={base(`author-${msg().id}`)} style={look.authorStyle}>
                    {msg().author}
                  </Text>
                )}
              </If>
              <If when={Boolean(msg().timestamp)}>
                {() => (
                  <Text testID={base(`ts-${msg().id}`)} style={look.timestampStyle}>
                    {msg().timestamp}
                  </Text>
                )}
              </If>
            </View>
          )}
        </If>

        <If when={Boolean(msg().meta) && !isUser()}>
          {() => (
            <View testID={base(`meta-${msg().id}`)} style={look.metaSlotStyle}>
              {msg().meta}
            </View>
          )}
        </If>

        <View
          testID={base(`bubble-${msg().id}`)}
          style={look.bubbleStyle(isUser() ? "user" : "assistant")}
        >
          <If when={typeof msg().content === "string"}>
            {() => (
              <Text testID={base(`text-${msg().id}`)} style={look.messageTextStyle}>
                {msg().content}
              </Text>
            )}
          </If>
          <If when={typeof msg().content !== "string"}>
            {() => <>{msg().content}</>}
          </If>

          <If when={msg().status === "aborted" && !msgStreaming()}>
            {() => (
              <View testID={base(`aborted-${msg().id}`)} style={look.abortedWrapStyle}>
                <ToneBadge testID={base(`aborted-badge-${msg().id}`)} tone="neutral" label={copy().stopped} />
              </View>
            )}
          </If>

          <If when={Boolean(msg().status === "error" || msg().error) && !msgStreaming()}>
            {() => (
              <View testID={base(`error-${msg().id}`)} style={look.errorWrapStyle}>
                <ToneAlert
                  testID={base(`error-alert-${msg().id}`)}
                  tone="destructive"
                  locale={resolvedLocale()}
                >
                  {msg().error ?? copy().generationFailed}
                </ToneAlert>
              </View>
            )}
          </If>

          <If when={msgStreaming()}>
            {() => (
              <View testID={base(`streaming-${msg().id}`)} style={look.streamingWrapStyle}>
                <View testID={base(`streaming-inner-${msg().id}`)} style={look.streamingInnerStyle}>
                  <View
                    testID={base(`streaming-spinner-${msg().id}`)}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={look.spinnerWrapStyle}
                  >
                    <ToneSpinner size={12} tone="accent" />
                  </View>
                  <Text testID={base(`generating-${msg().id}`)} style={look.generatingLabelStyle}>
                    {copy().generating}
                  </Text>
                </View>
                <If when={Boolean(props.onStop)}>
                  {() => (
                    <Button
                      testID={base(`stop-${msg().id}`)}
                      accessibilityLabel={stopText()}
                      style={look.stopButtonStyle}
                      hoverStyle={look.stopButtonHoverStyle}
                      focusVisibleStyle={look.stopButtonFocusVisibleStyle}
                      onMouseEnter={() => hoveredStop.set(true)}
                      onMouseLeave={() => hoveredStop.set(false)}
                      onPress={() => props.onStop?.()}
                    >
                      <View
                        testID={base(`stop-block-${msg().id}`)}
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={look.stopBlockStyle(stopHovered())}
                      />
                      <Text testID={base(`stop-label-${msg().id}`)} style={look.stopTextStyle(stopHovered())}>
                        {stopText()}
                      </Text>
                    </Button>
                  )}
                </If>
              </View>
            )}
          </If>
        </View>

        <If when={showFooter()}>
          {() => (
            <View testID={base(`footer-${msg().id}`)} style={look.footerStyle}>
              <If when={Boolean(msg().branch && msg().branch!.total > 1)}>
                {() => renderBranch()}
              </If>

              <If when={!isUser() && !msgStreaming()}>
                {() => (
                  <>
                    <If when={Boolean(msg().copyText)}>
                      {() => (
                        <ToneCopyButton
                          testID={base(`copy-${msg().id}`)}
                          text={msg().copyText as string}
                          label={copy().copy}
                          copiedLabel={copy().copied}
                          variant="ghost"
                          size="sm"
                        />
                      )}
                    </If>

                <Button
                  testID={base(`feedback-up-${msg().id}`)}
                  accessibilityLabel={copy().helpful}
                  accessibilityState={{ pressed: fb() === "up" }}
                  style={look.feedbackButtonStyle(fb() === "up", "up", hoveredFeedback() === upKey())}
                  focusVisibleStyle={look.feedbackFocusVisibleStyle}
                  onMouseEnter={() => hoveredFeedback.set(upKey())}
                  onMouseLeave={() => {
                    if (hoveredFeedback() === upKey()) hoveredFeedback.set(null);
                  }}
                  onPress={() => handleFeedbackToggle(msg(), "up")}
                >
                  <ToneIcon
                    name="thumbs-up"
                    size={13}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.feedbackIconTint(fb() === "up", "up", hoveredFeedback() === upKey())}
                  />
                </Button>

                <Button
                  testID={base(`feedback-down-${msg().id}`)}
                  accessibilityLabel={copy().notHelpful}
                  accessibilityState={{ pressed: fb() === "down" }}
                  style={look.feedbackButtonStyle(fb() === "down", "down", hoveredFeedback() === downKey())}
                  focusVisibleStyle={look.feedbackFocusVisibleStyle}
                  onMouseEnter={() => hoveredFeedback.set(downKey())}
                  onMouseLeave={() => {
                    if (hoveredFeedback() === downKey()) hoveredFeedback.set(null);
                  }}
                  onPress={() => handleFeedbackToggle(msg(), "down")}
                >
                  <ToneIcon
                    name="thumbs-down"
                    size={13}
                    strokeWidth={TONE_ICON_STROKE}
                    absoluteStrokeWidth
                    tint={look.feedbackIconTint(fb() === "down", "down", hoveredFeedback() === downKey())}
                  />
                </Button>

                    <If when={canRegenerate()}>
                      {() => (
                        <Button
                          testID={base(`regenerate-${msg().id}`)}
                          accessibilityLabel={copy().regenerate}
                          style={look.regenerateButtonStyle(regenHovered())}
                          focusVisibleStyle={look.regenerateFocusVisibleStyle}
                          onMouseEnter={() => hoveredRegenerate.set(msg().id)}
                          onMouseLeave={() => {
                            if (hoveredRegenerate() === msg().id) hoveredRegenerate.set(null);
                          }}
                          onPress={() => {
                            const m = msg();
                            m.onRegenerate?.();
                            props.onRegenerate?.(m.id);
                          }}
                        >
                          <ToneIcon
                            name="refresh-cw"
                            size={12}
                            strokeWidth={TONE_ICON_STROKE}
                            absoluteStrokeWidth
                            tint={look.regenerateIconTint(regenHovered())}
                          />
                          <Text testID={base(`regenerate-label-${msg().id}`)} style={look.regenerateTextStyle(regenHovered())}>
                            {copy().regenerate}
                          </Text>
                        </Button>
                      )}
                    </If>

                    {msg().actions}
                  </>
                )}
              </If>
            </View>
          )}
        </If>
      </View>
    );
  };

  return (
    <View
      testID={props.testID}
      class={[props.class, props.className].filter(Boolean).join(" ") || undefined}
      style={look.rootStyle}
    >
      <View testID={base("live")} style={look.liveRegionStyle} accessibilityLiveRegion="polite">
        <Text testID={base("live-text")} style={look.systemTextStyle}>
          {props.streaming ? copy().assistantGenerating : ""}
        </Text>
      </View>

      <Scroll
        testID={base("scroll")}
        class={props.scrollClassName}
        style={{ ...look.scrollStyle, ...(props.scrollStyle ?? {}) }}
        ref={(node: ScrollRef) => {
          scrollRef = node;
        }}
        onScroll={handleScroll}
        onLayout={(e) => {
          resetLayoutForThread();
          const h = e.bounds.size.height;
          if (h !== viewportHeight()) viewportHeight.set(h);
        }}
      >
        <View
          testID={base("content")}
          style={{ ...look.contentStyle, ...(props.contentStyle ?? {}) }}
          onLayout={(e) => {
            resetLayoutForThread();
            const h = e.bounds.size.height;
            if (h !== contentHeight()) contentHeight.set(h);
          }}
        >
          <If when={Boolean(props.leading)}>
            {() => (
              <View testID={base("leading")} style={{ width: "100%", alignItems: "center" }}>
                {props.leading}
              </View>
            )}
          </If>
          <If when={props.messages.length === 0}>
            {() =>
              props.emptyState ?? (
                <View testID={base("empty")} style={look.emptyWrapStyle}>
                  <Text testID={base("empty-text")} style={look.emptyTextStyle}>
                    {copy().startConversation}
                  </Text>
                </View>
              )
            }
          </If>
          <If when={props.messages.length > 0}>
            {() => (
              <Each of={props.messages} key={(msg) => msg.id}>
                {(msg, idx) => renderMessage(msg, idx)}
              </Each>
            )}
          </If>
        </View>
      </Scroll>

      <If when={!isPinned()}>
        {() => (
          <View testID={base("jump")} style={look.jumpWrapStyle}>
            <View testID={base("jump-pill")} style={look.jumpPillStyle}>
              <Button
                testID={base("jump-button")}
                accessibilityLabel={copy().jumpToLatest}
                style={look.jumpButtonStyle}
                focusVisibleStyle={look.jumpFocusVisibleStyle}
                onPress={() => scrollToBottom(true)}
              >
                <If when={Boolean(props.streaming)}>
                  {() => (
                    <View
                      testID={base("jump-spinner")}
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      style={look.jumpSpinnerWrapStyle}
                    >
                      <ToneSpinner size={12} tone="accent" />
                    </View>
                  )}
                </If>
                <Text testID={base("jump-label")} style={look.jumpLabelStyle}>
                  {copy().jumpToLatest}
                </Text>
                <ToneIcon
                  name="arrow-down"
                  size={13}
                  strokeWidth={TONE_ICON_STROKE}
                  absoluteStrokeWidth
                  tint={look.ink}
                />
              </Button>
            </View>
          </View>
        )}
      </If>
    </View>
  );
}

export const ChatThread = ToneChatThread;
export type ChatThreadProps = ToneChatThreadProps;
export default ToneChatThread;
