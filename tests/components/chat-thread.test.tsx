import { expect, open, test } from "nsh/test";
import {
  CHAT_THREAD_ACTION_BUTTON,
  CHAT_THREAD_ACTION_GLYPH,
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
  chatThreadDistance,
  chatThreadLook,
  formatChatBranchLabel,
  isChatMessageStreaming,
  isChatThreadPinned,
  resolveChatMessageFeedback,
  resolveChatThreadCopy,
  resolveChatThreadStopLabel,
  shouldChatThreadUnpin,
  showChatMessageFooter,
  toggleChatFeedback,
  toneColor,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};
const spa = (app: any, id: string) => {
  const t = app.texts(`id:${id}`)[0];
  if (t === undefined) return null;
  const s = app.spanStyle(`id:${id} >> text:${t}`);
  return s ? [s.color, s.fontSize, s.fontWeight, s.lineHeight] : null;
};

test("chat thread foundation: constants, copy, streaming/footer/feedback/scroll helpers and look styles", () => {
  // Constants.
  expect(CHAT_THREAD_MAX_WIDTH).toBe(740);
  expect(CHAT_THREAD_PAD_X).toBe(16);
  expect(CHAT_THREAD_PAD_Y).toBe(16);
  expect(CHAT_THREAD_CONTENT_GAP).toBe(20);
  expect(CHAT_THREAD_EMPTY_PAD_Y).toBe(48);
  expect(CHAT_THREAD_MSG_GAP).toBe(6);
  expect(CHAT_THREAD_META_GAP).toBe(8);
  expect(CHAT_THREAD_META_PAD_X).toBe(4);
  expect(CHAT_THREAD_USER_MAX_WIDTH).toBe("85%");
  expect(CHAT_THREAD_USER_PAD_X).toBe(16);
  expect(CHAT_THREAD_USER_PAD_Y).toBe(10);
  expect(CHAT_THREAD_SYSTEM_PAD_X).toBe(12);
  expect(CHAT_THREAD_SYSTEM_PAD_Y).toBe(4);
  expect(CHAT_THREAD_SYSTEM_RADIUS).toBe(6);
  expect(CHAT_THREAD_FOOTER_MARGIN_TOP).toBe(2);
  expect(CHAT_THREAD_FOOTER_GAP).toBe(6);
  expect(CHAT_THREAD_BRANCH_GLYPH).toBe(12);
  expect(CHAT_THREAD_BRANCH_BUTTON).toBe(24);
  expect(CHAT_THREAD_ACTION_BUTTON).toBe(28);
  expect(CHAT_THREAD_ACTION_RADIUS).toBe(10);
  expect(CHAT_THREAD_ACTION_GLYPH).toBe(13);
  expect(CHAT_THREAD_REGENERATE_HEIGHT).toBe(28);
  expect(CHAT_THREAD_REGENERATE_PAD_X).toBe(8);
  expect(CHAT_THREAD_REGENERATE_GLYPH).toBe(12);
  expect(CHAT_THREAD_STREAMING_MARGIN_TOP).toBe(8);
  expect(CHAT_THREAD_STREAMING_GAP).toBe(8);
  expect(CHAT_THREAD_SPINNER_SIZE).toBe(12);
  expect(CHAT_THREAD_GENERATING_GAP).toBe(6);
  expect(CHAT_THREAD_STOP_HEIGHT).toBe(28);
  expect(CHAT_THREAD_STOP_RADIUS).toBe(10);
  expect(CHAT_THREAD_STOP_PAD_X).toBe(10);
  expect(CHAT_THREAD_STOP_GAP).toBe(4);
  expect(CHAT_THREAD_STOP_BLOCK).toBe(8);
  expect(CHAT_THREAD_NOTICE_MARGIN_TOP).toBe(8);
  expect(CHAT_THREAD_JUMP_BOTTOM).toBe(14);
  expect(CHAT_THREAD_JUMP_PAD_X).toBe(16);
  expect(CHAT_THREAD_JUMP_PILL_PAD_X).toBe(14);
  expect(CHAT_THREAD_JUMP_PILL_PAD_Y).toBe(6);
  expect(CHAT_THREAD_JUMP_GAP).toBe(6);
  expect(CHAT_THREAD_JUMP_ARROW).toBe(13);
  expect(CHAT_THREAD_STICK_THRESHOLD).toBe(64);
  expect(CHAT_THREAD_LIVE_SIZE).toBe(1);
  expect(CHAT_THREAD_BRANCH_DISABLED_OPACITY).toBe(0.35);

  // Copy.
  expect(resolveChatThreadCopy()).toEqual({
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
  });
  expect(resolveChatThreadCopy("zh")).toEqual({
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
  });
  expect(resolveChatThreadCopy("zh-CN").jumpToLatest).toBe("回到底部");
  expect(resolveChatThreadStopLabel(undefined, "en")).toBe("Stop generating");
  expect(resolveChatThreadStopLabel(undefined, "zh")).toBe("停止生成");
  expect(resolveChatThreadStopLabel("Abort run", "zh")).toBe("Abort run");

  // Streaming resolution.
  expect(isChatMessageStreaming({ role: "assistant", streaming: true }, false, true)).toBe(true);
  expect(isChatMessageStreaming({ role: "assistant" }, true, true)).toBe(true);
  expect(isChatMessageStreaming({ role: "assistant" }, true, false)).toBe(false);
  expect(isChatMessageStreaming({ role: "user" }, true, true)).toBe(false);
  expect(isChatMessageStreaming({ role: "user", streaming: true }, false, false)).toBe(true);
  expect(isChatMessageStreaming({ role: "system" }, true, true)).toBe(false);

  // Feedback resolution and toggling.
  expect(resolveChatMessageFeedback({ id: "m2", feedback: "up" }, { m2: "down" })).toBe("up");
  expect(resolveChatMessageFeedback({ id: "m2", feedback: null }, { m2: "down" })).toBeNull();
  expect(resolveChatMessageFeedback({ id: "m2" }, { m2: "down" })).toBe("down");
  expect(resolveChatMessageFeedback({ id: "m2" }, {})).toBeNull();
  expect(toggleChatFeedback(null, "up")).toBe("up");
  expect(toggleChatFeedback("up", "up")).toBeNull();
  expect(toggleChatFeedback("up", "down")).toBe("down");
  expect(toggleChatFeedback("down", "down")).toBeNull();

  // Footer visibility.
  expect(showChatMessageFooter({ role: "system" }, false, true, true)).toBe(false);
  expect(showChatMessageFooter({ role: "assistant", copyText: "x" }, true, true, true)).toBe(false);
  expect(showChatMessageFooter({ role: "user" }, false, true, true)).toBe(false);
  expect(
    showChatMessageFooter(
      { role: "user", branch: { current: 1, total: 2 } },
      false,
      false,
      false,
    ),
  ).toBe(true);
  expect(showChatMessageFooter({ role: "assistant", copyText: "x" }, false, false, false)).toBe(true);
  expect(showChatMessageFooter({ role: "assistant" }, false, true, false)).toBe(true);
  expect(showChatMessageFooter({ role: "assistant" }, false, false, true)).toBe(true);
  expect(
    showChatMessageFooter({ role: "assistant", actions: undefined as any }, false, false, false),
  ).toBe(false);
  expect(showChatMessageFooter({ role: "assistant" }, false, false, false)).toBe(false);

  // Scroll math.
  expect(chatThreadDistance(500, 100, 200)).toBe(200);
  expect(chatThreadDistance(500, 400, 200)).toBe(0);
  expect(chatThreadDistance(Number.NaN, 10, 20)).toBe(0);
  expect(chatThreadDistance(500, 200, 200)).toBe(100);
  expect(isChatThreadPinned(64, 64)).toBe(true);
  expect(isChatThreadPinned(65, 64)).toBe(false);
  expect(isChatThreadPinned(10, Number.NaN)).toBe(true);
  expect(isChatThreadPinned(65, Number.NaN)).toBe(false);
  expect(shouldChatThreadUnpin(200, 190, 50)).toBe(true);
  expect(shouldChatThreadUnpin(200, 199, 50)).toBe(false);
  expect(shouldChatThreadUnpin(200, 190, 4)).toBe(false);
  expect(shouldChatThreadUnpin(100, 150, 50)).toBe(false);
  expect(formatChatBranchLabel(2, 3)).toBe("2 / 3");
  expect(formatChatBranchLabel(1, 1)).toBe("1 / 1");

  // Look styles (light tokens).
  const look = chatThreadLook({ style: { marginTop: 2 } });
  const root = rec(look.rootStyle);
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minHeight).toBe(0);
  expect(root.borderRadius).toBe(22);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.overflow).toBe("hidden");
  expect(root.marginTop).toBe(2);
  const live = rec(look.liveRegionStyle);
  expect(live.position).toBe("absolute");
  expect(live.top).toBe(0);
  expect(live.left).toBe(0);
  expect(live.width).toBe(1);
  expect(live.height).toBe(1);
  expect(live.opacity).toBe(0);
  expect(live.overflow).toBe("hidden");
  expect(live.pointerEvents).toBe("none");
  const scroll = rec(look.scrollStyle);
  expect(scroll.flexGrow).toBe(1);
  expect(scroll.flexShrink).toBe(1);
  expect(scroll.minHeight).toBe(0);
  expect(scroll.width).toBe("100%");
  const content = rec(look.contentStyle);
  expect(content.width).toBe("100%");
  expect(content.maxWidth).toBe(740);
  // Density tiers: compact tightens content/msg spacing, default preserves constants.
  const compactLook = chatThreadLook({ density: () => "compact" });
  const compactContent = rec(compactLook.contentStyle);
  expect(compactContent.gap).toBe(12);
  expect(compactContent.paddingHorizontal).toBe(14);
  expect(compactContent.paddingVertical).toBe(10);
  expect(rec(compactLook.messageStyle("user")).gap).toBe(4);
  expect(rec(compactLook.bubbleStyle("user")).paddingVertical).toBe(8);
  expect(rec(compactLook.footerStyle).gap).toBe(4);
  expect(rec(compactLook.emptyWrapStyle).paddingVertical).toBe(24);
  const spaciousLook = chatThreadLook({ density: () => "spacious" });
  expect(rec(spaciousLook.contentStyle).gap).toBe(24);
  expect(rec(spaciousLook.messageStyle("assistant")).gap).toBe(8);
  expect(content.alignSelf).toBe("center");
  expect(content.flexDirection).toBe("column");
  expect(content.gap).toBe(20);
  expect(content.paddingHorizontal).toBe(16);
  expect(content.paddingVertical).toBe(16);
  expect(content.minWidth).toBe(0);
  expect(rec(look.emptyWrapStyle).paddingVertical).toBe(48);
  expect(rec(look.emptyWrapStyle).alignItems).toBe("center");
  const emptyText = rec(look.emptyTextStyle);
  expect(emptyText.fontSize).toBe(14);
  expect(emptyText.lineHeight).toBe(21);
  expect(emptyText.color).toBe("#4c4c52ff");
  expect(emptyText.textAlign).toBe("center");
  const systemRow = rec(look.systemRowStyle);
  expect(systemRow.flexDirection).toBe("row");
  expect(systemRow.justifyContent).toBe("center");
  const systemBubble = rec(look.systemBubbleStyle);
  expect(systemBubble.borderRadius).toBe(6);
  expect(systemBubble.borderWidth).toBe(1);
  expect(systemBubble.borderColor).toBe("#09090b0e");
  expect(systemBubble.backgroundColor).toBe("#fafafaff");
  expect(systemBubble.paddingHorizontal).toBe(12);
  expect(systemBubble.paddingVertical).toBe(4);
  const systemText = rec(look.systemTextStyle);
  expect(systemText.fontSize).toBe(13);
  expect(systemText.lineHeight).toBe(19.5);
  expect(systemText.color).toBe("#4c4c52ff");
  const msgUser = rec(look.messageStyle("user"));
  expect(msgUser.width).toBe("100%");
  expect(msgUser.flexDirection).toBe("column");
  expect(msgUser.gap).toBe(6);
  expect(msgUser.alignItems).toBe("flex-end");
  expect(msgUser.minWidth).toBe(0);
  expect(rec(look.messageStyle("assistant")).alignItems).toBe("flex-start");
  const header = rec(look.headerStyle);
  expect(header.flexDirection).toBe("row");
  expect(header.alignItems).toBe("center");
  expect(header.gap).toBe(8);
  expect(header.paddingHorizontal).toBe(4);
  const author = rec(look.authorStyle);
  expect(author.fontSize).toBe(13);
  expect(author.lineHeight).toBe(19.5);
  expect(author.fontWeight).toBe(500);
  expect(author.color).toBe("#323236ff");
  const ts = rec(look.timestampStyle);
  expect(ts.fontSize).toBe(13);
  expect(ts.lineHeight).toBe(19.5);
  expect(ts.fontVariant).toEqual(["tabular-nums"]);
  expect(ts.color).toBe("#4c4c52ff");
  const metaSlot = rec(look.metaSlotStyle);
  expect(metaSlot.width).toBe("100%");
  expect(metaSlot.gap).toBe(8);
  const messageText = rec(look.messageTextStyle);
  expect(messageText.fontSize).toBe(15);
  expect(messageText.lineHeight).toBe(22.5);
  expect(messageText.color).toBe("#09090bff");
  const bubbleUser = rec(look.bubbleStyle("user"));
  expect(bubbleUser.maxWidth).toBe("85%");
  expect(bubbleUser.borderRadius).toBe(22);
  expect(bubbleUser.backgroundColor).toBe("#fafafaff");
  expect(bubbleUser.paddingHorizontal).toBe(16);
  expect(bubbleUser.paddingVertical).toBe(10);
  const bubbleAssistant = rec(look.bubbleStyle("assistant"));
  expect(bubbleAssistant.width).toBe("100%");
  expect(bubbleAssistant.backgroundColor).toBeUndefined();
  expect(rec(look.abortedWrapStyle).marginTop).toBe(8);
  expect(rec(look.abortedWrapStyle).alignItems).toBe("flex-start");
  expect(rec(look.errorWrapStyle).marginTop).toBe(8);
  const streamingWrap = rec(look.streamingWrapStyle);
  expect(streamingWrap.marginTop).toBe(8);
  expect(streamingWrap.flexDirection).toBe("row");
  expect(streamingWrap.flexWrap).toBe("wrap");
  expect(streamingWrap.alignItems).toBe("center");
  expect(streamingWrap.gap).toBe(8);
  const streamingInner = rec(look.streamingInnerStyle);
  expect(streamingInner.flexDirection).toBe("row");
  expect(streamingInner.alignItems).toBe("center");
  expect(streamingInner.gap).toBe(6);
  const spinnerWrap = rec(look.spinnerWrapStyle);
  expect(spinnerWrap.width).toBe(12);
  expect(spinnerWrap.height).toBe(12);
  expect(spinnerWrap.alignItems).toBe("center");
  expect(spinnerWrap.justifyContent).toBe("center");
  expect(spinnerWrap.flexShrink).toBe(0);
  const generating = rec(look.generatingLabelStyle);
  expect(generating.fontSize).toBe(13);
  expect(generating.lineHeight).toBe(19.5);
  expect(generating.fontWeight).toBe(500);
  expect(generating.color).toBe(toneColor("tone-accent-ink"));
  const stopButton = rec(look.stopButtonStyle);
  expect(stopButton.flexDirection).toBe("row");
  expect(stopButton.alignItems).toBe("center");
  expect(stopButton.gap).toBe(4);
  expect(stopButton.height).toBe(28);
  expect(stopButton.borderRadius).toBe(10);
  expect(stopButton.borderWidth).toBe(1);
  expect(stopButton.borderColor).toBe("#e8e8ebff");
  expect(stopButton.backgroundColor).toBe("#fafafaff");
  expect(stopButton.paddingHorizontal).toBe(10);
  expect(stopButton.transitionProperty).toBe("border-color, background-color");
  expect(rec(look.stopButtonHoverStyle).borderColor).toBe(toneColor("tone-border-hover"));
  expect(String(rec(look.stopButtonFocusVisibleStyle).boxShadow)).toContain("0 0");
  expect(rec(look.stopTextStyle(false)).color).toBe("#323236ff");
  expect(rec(look.stopTextStyle(true)).color).toBe("#09090bff");
  expect(rec(look.stopTextStyle(false)).fontWeight).toBe(500);
  const stopBlock = rec(look.stopBlockStyle(false));
  expect(stopBlock.width).toBe(8);
  expect(stopBlock.height).toBe(8);
  expect(stopBlock.borderRadius).toBe(2);
  expect(stopBlock.backgroundColor).toBe("#323236ff");
  expect(rec(look.stopBlockStyle(true)).backgroundColor).toBe("#09090bff");
  const footer = rec(look.footerStyle);
  expect(footer.marginTop).toBe(2);
  expect(footer.flexDirection).toBe("row");
  expect(footer.flexWrap).toBe("wrap");
  expect(footer.alignItems).toBe("center");
  expect(footer.gap).toBe(6);
  const branchGroup = rec(look.branchGroupStyle);
  expect(branchGroup.flexDirection).toBe("row");
  expect(branchGroup.alignItems).toBe("center");
  expect(branchGroup.gap).toBe(2);
  const branchButton = rec(look.branchButtonStyle(false));
  expect(branchButton.width).toBe(24);
  expect(branchButton.height).toBe(24);
  expect(branchButton.borderRadius).toBe(12);
  expect(branchButton.alignItems).toBe("center");
  expect(branchButton.justifyContent).toBe("center");
  expect(branchButton.backgroundColor).toBe(toneColor("transparent"));
  expect(branchButton.opacity).toBe(1);
  expect(branchButton.transitionProperty).toBe("background-color");
  expect(rec(look.branchButtonStyle(true)).opacity).toBe(0.35);
  expect(rec(look.branchButtonHoverStyle).backgroundColor).toBe("#09090b0a");
  expect(look.branchGlyphTint(false)).toBe("#323236ff");
  expect(look.branchGlyphTint(true)).toBe("#09090bff");
  const branchLabel = rec(look.branchLabelStyle);
  expect(branchLabel.fontFamily).toContain("ui-monospace");
  expect(branchLabel.fontSize).toBe(13);
  expect(branchLabel.lineHeight).toBe(19.5);
  expect(branchLabel.fontWeight).toBe(500);
  expect(branchLabel.fontVariant).toEqual(["tabular-nums"]);
  expect(branchLabel.color).toBe("#323236ff");
  expect(branchLabel.paddingHorizontal).toBe(4);
  const fbUp = rec(look.feedbackButtonStyle(true, "up", false));
  expect(fbUp.width).toBe(28);
  expect(fbUp.height).toBe(28);
  expect(fbUp.borderRadius).toBe(10);
  expect(fbUp.alignItems).toBe("center");
  expect(fbUp.justifyContent).toBe("center");
  expect(fbUp.backgroundColor).toBe(toneColor("tone-success-soft"));
  expect(fbUp.transitionProperty).toBe("background-color, color");
  expect(rec(look.feedbackButtonStyle(true, "down", false)).backgroundColor).toBe(
    toneColor("tone-danger-soft"),
  );
  expect(rec(look.feedbackButtonStyle(false, "up", false)).backgroundColor).toBe(toneColor("transparent"));
  expect(rec(look.feedbackButtonStyle(false, "up", true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.feedbackButtonStyle(true, "up", true)).backgroundColor).toBe(
    toneColor("tone-success-soft"),
  );
  expect(look.feedbackIconTint(true, "up", false)).toBe(toneColor("tone-success-ink"));
  expect(look.feedbackIconTint(true, "down", false)).toBe(toneColor("tone-danger-ink"));
  expect(look.feedbackIconTint(false, "up", false)).toBe("#4c4c52ff");
  expect(look.feedbackIconTint(false, "up", true)).toBe("#09090bff");
  expect(String(rec(look.feedbackFocusVisibleStyle).boxShadow)).toContain("0 0");
  const regen = rec(look.regenerateButtonStyle(false));
  expect(regen.flexDirection).toBe("row");
  expect(regen.alignItems).toBe("center");
  expect(regen.gap).toBe(4);
  expect(regen.height).toBe(28);
  expect(regen.borderRadius).toBe(10);
  expect(regen.paddingHorizontal).toBe(8);
  expect(regen.backgroundColor).toBe(toneColor("transparent"));
  expect(regen.transitionProperty).toBe("background-color");
  expect(rec(look.regenerateButtonStyle(true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.regenerateTextStyle(false)).color).toBe("#4c4c52ff");
  expect(rec(look.regenerateTextStyle(true)).color).toBe("#09090bff");
  expect(rec(look.regenerateTextStyle(false)).fontSize).toBe(13);
  expect(look.regenerateIconTint(false)).toBe("#4c4c52ff");
  expect(look.regenerateIconTint(true)).toBe("#09090bff");
  expect(String(rec(look.regenerateFocusVisibleStyle).boxShadow)).toContain("0 0");
  const jumpWrap = rec(look.jumpWrapStyle);
  expect(jumpWrap.position).toBe("absolute");
  expect(jumpWrap.left).toBe(0);
  expect(jumpWrap.right).toBe(0);
  expect(jumpWrap.bottom).toBe(14);
  expect(jumpWrap.zIndex).toBe(10);
  expect(jumpWrap.alignItems).toBe("center");
  expect(jumpWrap.paddingHorizontal).toBe(16);
  expect(jumpWrap.pointerEvents).toBe("box-none");
  const jumpPill = rec(look.jumpPillStyle);
  expect(jumpPill.borderWidth).toBe(1);
  expect(jumpPill.borderRadius).toBe(9999);
  expect(jumpPill.borderCurve).toBe("continuous");
  expect(jumpPill.flexDirection).toBe("row");
  expect(jumpPill.alignItems).toBe("center");
  expect(jumpPill.backgroundColor).toBeTruthy();
  expect(jumpPill.boxShadow).toBeTruthy();
  const jumpButton = rec(look.jumpButtonStyle);
  expect(jumpButton.flexDirection).toBe("row");
  expect(jumpButton.alignItems).toBe("center");
  expect(jumpButton.gap).toBe(6);
  expect(jumpButton.borderRadius).toBe(9999);
  expect(jumpButton.paddingHorizontal).toBe(14);
  expect(jumpButton.paddingVertical).toBe(6);
  const jumpLabel = rec(look.jumpLabelStyle);
  expect(jumpLabel.fontSize).toBe(13);
  expect(jumpLabel.lineHeight).toBe(19.5);
  expect(jumpLabel.fontWeight).toBe(500);
  expect(jumpLabel.color).toBe("#09090bff");
  const jumpSpinner = rec(look.jumpSpinnerWrapStyle);
  expect(jumpSpinner.width).toBe(12);
  expect(jumpSpinner.height).toBe(12);
  expect(jumpSpinner.alignItems).toBe("center");
  expect(jumpSpinner.justifyContent).toBe("center");
  expect(jumpSpinner.flexShrink).toBe(0);
  expect(look.ink).toBe("#09090bff");
  expect(look.secondaryInk).toBe("#323236ff");
  expect(look.mutedInk).toBe("#4c4c52ff");
  expect(look.accentInk).toBe(toneColor("tone-accent-ink"));
});

test("chat thread static: scrolled main thread geometry, system/user/assistant turns, aborted/error notices, stream strip, zh and empty states", async () => {
  const app = await open("./entries/chat-thread.tsx", {
    colorScheme: "light",
    width: 800,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:ct-main-scroll", { timeout: 3000 });
  await app.wait(300);

  // Main thread auto-scrolled to the bottom (content 773 tall in a 338 viewport → offset 435).
  expect(b(app.layout("id:ct-main"))).toEqual([16, 16, 720, 340]);
  expect(b(app.layout("id:ct-main-live"))).toEqual([17, 17, 1, 1]);
  expect(b(app.layout("id:ct-main-scroll"))).toEqual([17, 17, 718, 338]);
  expect(b(app.layout("id:ct-main-content"))).toEqual([17, -418, 718, 773]);
  expect(b(app.layout("id:ct-main-system-row-sys"))).toEqual([33, -402, 686, 30]);
  expect(b(app.layout("id:ct-main-system-sys"))).toEqual([263, -402, 227, 30]);
  expect(b(app.layout("id:ct-main-system-text-sys"))).toEqual([276, -397, 201, 20]);
  expect(b(app.layout("id:ct-main-msg-m1"))).toEqual([33, -352, 686, 90]);
  expect(b(app.layout("id:ct-main-header-m1"))).toEqual([645, -352, 74, 19]);
  expect(b(app.layout("id:ct-main-author-m1"))).toEqual([649, -352, 22, 19]);
  expect(b(app.layout("id:ct-main-ts-m1"))).toEqual([679, -352, 36, 19]);
  expect(b(app.layout("id:ct-main-bubble-m1"))).toEqual([136, -327, 583, 65]);
  expect(b(app.layout("id:ct-main-text-m1"))).toEqual([152, -317, 551, 45]);
  expect(b(app.layout("id:ct-main-msg-m2"))).toEqual([33, -242, 686, 127]);
  expect(b(app.layout("id:ct-main-header-m2"))).toEqual([33, -242, 103, 20]);
  expect(b(app.layout("id:ct-main-meta-m2"))).toEqual([33, -216, 686, 14]);
  expect(b(app.layout("id:ct-main-bubble-m2"))).toEqual([33, -196, 686, 45]);
  expect(b(app.layout("id:ct-main-text-m2"))).toEqual([33, -196, 686, 45]);
  expect(b(app.layout("id:ct-main-footer-m2"))).toEqual([33, -143, 355, 28]);
  expect(b(app.layout("id:ct-main-branch-m2"))).toEqual([33, -141, 96, 24]);
  expect(b(app.layout("id:ct-main-branch-prev-m2"))).toEqual([33, -141, 24, 24]);
  expect(b(app.layout("id:ct-main-branch-label-m2"))).toEqual([59, -139, 44, 20]);
  expect(b(app.layout("id:ct-main-branch-next-m2"))).toEqual([105, -141, 24, 24]);
  expect(b(app.layout("id:ct-main-copy-m2"))).toEqual([135, -143, 75, 28]);
  expect(b(app.layout("id:ct-main-feedback-up-m2"))).toEqual([216, -143, 28, 28]);
  expect(b(app.layout("id:ct-main-feedback-down-m2"))).toEqual([250, -143, 28, 28]);
  expect(b(app.layout("id:ct-main-regenerate-m2"))).toEqual([284, -143, 104, 28]);
  expect(b(app.layout("id:ct-main-regenerate-label-m2"))).toEqual([308, -139, 72, 20]);
  expect(b(app.layout("id:ct-main-msg-m3"))).toEqual([33, -95, 686, 68]);
  expect(b(app.layout("id:ct-main-bubble-m3"))).toEqual([282, -70, 437, 43]);
  expect(b(app.layout("id:ct-main-msg-m4"))).toEqual([33, -7, 686, 106]);
  expect(b(app.layout("id:ct-main-footer-m4"))).toEqual([33, 71, 143, 28]);
  expect(b(app.layout("id:ct-main-copy-m4"))).toEqual([33, 71, 75, 28]);
  expect(b(app.layout("id:ct-main-msg-m5"))).toEqual([33, 119, 686, 89]);
  expect(b(app.layout("id:ct-main-aborted-m5"))).toEqual([33, 150, 686, 22]);
  expect(b(app.layout("id:ct-main-aborted-badge-m5"))).toEqual([33, 150, 137, 22]);
  expect(b(app.layout("id:ct-main-footer-m5"))).toEqual([33, 180, 62, 28]);
  expect(b(app.layout("id:ct-main-msg-m6"))).toEqual([33, 228, 686, 111]);
  expect(b(app.layout("id:ct-main-error-m6"))).toEqual([33, 258, 686, 45]);
  expect(b(app.layout("id:ct-main-error-alert-m6"))).toEqual([33, 258, 686, 45]);
  expect(b(app.layout("id:ct-main-footer-m6"))).toEqual([33, 311, 62, 28]);
  expect(app.layout("id:ct-main-jump")).toBeNull();

  // Texts and accessibility.
  expect(app.texts("id:ct-main-system-text-sys")).toEqual(["Conversation started · 09:14"]);
  expect(app.texts("id:ct-main-author-m1")).toEqual(["Lin"]);
  expect(app.texts("id:ct-main-ts-m1")).toEqual(["09:14"]);
  expect(app.texts("id:ct-main-meta-m2")).toEqual(["est. 38ms"]);
  expect(app.texts("id:ct-main-text-m1")).toEqual([
    "Document revision pagination slows past 500k rows. How can we optimize without breaking the API?",
  ]);
  expect(app.texts("id:ct-main-branch-label-m2")).toEqual(["2 / 3"]);
  expect(app.texts("id:ct-main-regenerate-label-m2")).toEqual(["Regenerate"]);
  expect(app.texts("id:ct-main-aborted-badge-m5")).toEqual(["Generation stopped"]);
  expect(app.texts("id:ct-main-error-alert-m6")).toEqual(["Generation failed. Please retry."]);
  expect(app.texts("id:ct-main-live-text")).toEqual([""]);
  expect(app.texts("id:ct-main-log")).toEqual(["branch:2|regen:none|fb:none|msgfb:none|stop:0"]);
  expect(app.accessibility("id:ct-main-branch-m2")!.label).toBe("Message branch versions");
  expect(app.accessibility("id:ct-main-branch-prev-m2")!.label).toBe("Previous branch");
  expect(app.accessibility("id:ct-main-branch-next-m2")!.label).toBe("Next branch");
  expect(app.accessibility("id:ct-main-branch-prev-m2")!.disabled).toBe(false);
  expect(app.accessibility("id:ct-main-branch-next-m2")!.disabled).toBe(false);
  expect(app.accessibility("id:ct-main-copy-m2")!.label).toBe("Copy");
  expect(app.accessibility("id:ct-main-feedback-up-m2")!.label).toBe("Helpful");
  expect(app.accessibility("id:ct-main-feedback-up-m2")!.pressed).toBe("false");
  expect(app.accessibility("id:ct-main-feedback-down-m2")!.label).toBe("Not helpful");
  expect(app.accessibility("id:ct-main-feedback-down-m2")!.pressed).toBe("false");
  expect(app.accessibility("id:ct-main-regenerate-m2")!.label).toBe("Regenerate");
  expect(app.accessibility("id:ct-main-error-alert-m6")!.role).toBe("alert");

  // Light tokens and spans.
  const rootStyle = app.viewStyle("id:ct-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:ct-main-bubble-m1")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:ct-main-bubble-m1")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.viewStyle("id:ct-main-text-m1")!.backgroundColor).toBeUndefined();
  const sysBubble = app.viewStyle("id:ct-main-system-sys")!;
  expect(sysBubble.backgroundColor).toBe("#fafafaff");
  expect(sysBubble.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(sysBubble.borderWidths).toEqual([1, 1, 1, 1]);
  expect(sysBubble.borderColors).toEqual(["#09090b0e", "#09090b0e", "#09090b0e", "#09090b0e"]);
  expect(app.viewStyle("id:ct-main-feedback-up-m2")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:ct-main-feedback-up-m2")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:ct-main-regenerate-m2")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:ct-main-branch-prev-m2")!.cornerRadii).toEqual([12, 12, 12, 12]);
  expect(spa(app, "ct-main-system-text-sys")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "ct-main-author-m1")).toEqual(["#323236ff", 13, 500, 19.5]);
  expect(spa(app, "ct-main-ts-m1")).toEqual(["#4c4c52ff", 13, 400, 19.5]);
  expect(spa(app, "ct-main-text-m1")).toEqual(["#09090bff", 15, 400, 22.5]);
  expect(spa(app, "ct-main-branch-label-m2")).toEqual(["#323236ff", 13, 500, 19.5]);
  expect(spa(app, "ct-main-regenerate-label-m2")).toEqual(["#4c4c52ff", 13, 400, 19.5]);

  // Streaming fixture: spinner + label + stop button on the last assistant turn, live region text.
  expect(app.texts("id:ct-stream-stop-label-s4")).toEqual(["Abort run"]);
  expect(app.accessibility("id:ct-stream-stop-s4")!.label).toBe("Abort run");
  expect(app.texts("id:ct-stream-generating-s4")).toEqual(["Generating…"]);
  expect(b(app.layout("id:ct-stream-streaming-spinner-s4"))).toEqual([33, 1633, 12, 12]);
  expect(b(app.layout("id:ct-stream-stop-s4"))).toEqual([138, 1625, 99, 28]);
  expect(b(app.layout("id:ct-stream-stop-block-s4"))).toEqual([149, 1635, 8, 8]);
  const stopStyle = app.viewStyle("id:ct-stream-stop-s4")!;
  expect(stopStyle.backgroundColor).toBe("#fafafaff");
  expect(stopStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(stopStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(stopStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.texts("id:ct-stream-live-text")).toEqual(["Assistant is generating a response"]);
  expect(app.shows("id:ct-stream-footer-s4")).toBe(false);
  expect(app.texts("id:ct-stream-log")).toEqual(["stop:0"]);

  // zh thread labels and empty states.
  expect(b(app.layout("id:ct-zh"))).toEqual([16, 876, 720, 240]);
  expect(app.accessibility("id:ct-zh-copy-z2")!.label).toBe("复制");
  expect(app.texts("id:ct-zh-copy-z2")).toEqual(["复制"]);
  expect(app.accessibility("id:ct-zh-feedback-up-z2")!.label).toBe("有帮助");
  expect(app.accessibility("id:ct-zh-feedback-down-z2")!.label).toBe("无帮助");
  expect(app.accessibility("id:ct-zh-regenerate-z2")!.label).toBe("重新生成");
  expect(app.texts("id:ct-zh-regenerate-label-z2")).toEqual(["重新生成"]);
  expect(b(app.layout("id:ct-empty"))).toEqual([16, 396, 720, 140]);
  expect(app.texts("id:ct-empty-empty-text")).toEqual(["Start a new conversation"]);
  expect(app.texts("id:ct-empty-zh-empty-text")).toEqual(["开始一段新对话"]);
  expect(app.texts("id:ct-empty-custom-text")).toEqual(["Custom empty state"]);
  expect(app.shows("id:ct-empty-custom-empty-text")).toBe(false);
});

test("chat thread interactions: branch switcher, copy, feedback, regenerate, stop, zh feedback, smart scroll and jump-to-latest", async () => {
  const app = await open("./entries/chat-thread.tsx", {
    colorScheme: "light",
    width: 800,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:ct-main-scroll", { timeout: 3000 });
  await app.wait(300);

  // Branch next to 3 / 3 disables next and swaps the reply content.
  await app.press("id:ct-main-branch-next-m2");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.startsWith("branch:3") === true, {
    timeout: 2000,
  });
  expect(app.texts("id:ct-main-branch-label-m2")).toEqual(["3 / 3"]);
  expect(app.accessibility("id:ct-main-branch-next-m2")!.disabled).toBe(true);
  expect(app.texts("id:ct-main-text-m2")).toEqual([
    "Option C: Route read-heavy revision queries to a replica while keeping writes isolated.",
  ]);
  // Previous twice back to 1 / 3 disables previous.
  await app.press("id:ct-main-branch-prev-m2");
  await app.press("id:ct-main-branch-prev-m2");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.startsWith("branch:1") === true, {
    timeout: 2000,
  });
  expect(app.texts("id:ct-main-branch-label-m2")).toEqual(["1 / 3"]);
  expect(app.accessibility("id:ct-main-branch-prev-m2")!.disabled).toBe(true);
  expect(app.texts("id:ct-main-text-m2")).toEqual([
    "Option A: Add a composite index on (workspace_id, updated_at) to cut P95 from 420ms to 38ms.",
  ]);

  // Copy button flips its label.
  await app.press("id:ct-main-copy-m2");
  await app.waitUntil(() => app.texts("id:ct-main-copy-m2")[0] === "Copied", { timeout: 2000 });

  // Feedback: press up toggles on (success-soft, pressed true), press again clears it.
  await app.press("id:ct-main-feedback-up-m2");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.includes("fb:m2:up") === true, {
    timeout: 2000,
  });
  await app.wait(100);
  expect(app.accessibility("id:ct-main-feedback-up-m2")!.pressed).toBe("true");
  expect(app.viewStyle("id:ct-main-feedback-up-m2")!.backgroundColor).toBe(toneColor("tone-success-soft"));
  await app.press("id:ct-main-feedback-up-m2");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.includes("fb:m2:null") === true, {
    timeout: 2000,
  });
  await app.wait(100);
  expect(app.accessibility("id:ct-main-feedback-up-m2")!.pressed).toBe("false");
  expect(app.viewStyle("id:ct-main-feedback-up-m2")!.backgroundColor).toBeUndefined();
  // Down on m4 fires both the message callback and the thread callback.
  await app.press("id:ct-main-feedback-down-m4");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.includes("msgfb:m4:down") === true, {
    timeout: 2000,
  });
  await app.wait(100);
  expect(app.texts("id:ct-main-log")).toEqual(["branch:1|regen:none|fb:m4:down|msgfb:m4:down|stop:0"]);
  expect(app.accessibility("id:ct-main-feedback-down-m4")!.pressed).toBe("true");
  expect(app.viewStyle("id:ct-main-feedback-down-m4")!.backgroundColor).toBe(toneColor("tone-danger-soft"));

  // Regenerate cycles the branch and logs.
  await app.press("id:ct-main-regenerate-m2");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.includes("regen:m2:2") === true, {
    timeout: 2000,
  });
  expect(app.texts("id:ct-main-log")).toEqual(["branch:2|regen:m2:2|fb:m4:down|msgfb:m4:down|stop:0"]);
  expect(app.texts("id:ct-main-branch-label-m2")).toEqual(["2 / 3"]);

  // Stop button fires onStop.
  await app.press("id:ct-stream-stop-s4");
  await app.waitUntil(() => app.texts("id:ct-stream-log")[0] === "stop:1", { timeout: 2000 });

  // zh feedback fires with zh log prefix.
  await app.press("id:ct-zh-feedback-up-z2");
  await app.waitUntil(() => app.texts("id:ct-main-log")[0]?.includes("fb:zh:z2:up") === true, {
    timeout: 2000,
  });

  // Smart stick-to-bottom: starts pinned at the bottom with no jump pill.
  expect(b(app.layout("id:ct-long"))).toEqual([16, 1136, 720, 220]);
  expect(b(app.layout("id:ct-long-scroll"))).toEqual([17, 1137, 718, 218]);
  expect(b(app.layout("id:ct-long-content"))).toEqual([17, 756, 718, 599]);
  expect(app.shows("id:ct-long-jump")).toBe(false);
  expect(b(app.layout("id:ct-long-msg-l8"))).toEqual([33, 1280, 686, 59]);
  expect(b(app.layout("id:ct-long-msg-l1"))).toEqual([33, 772, 686, 43]);

  // Scrolling up unpins and shows the glass jump pill.
  await app.scroll("id:ct-long-scroll", -120);
  await app.waitUntil(() => app.shows("id:ct-long-jump"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ct-long-content"))).toEqual([17, 876, 718, 599]);
  expect(b(app.layout("id:ct-long-jump"))).toEqual([17, 1308, 718, 33]);
  expect(b(app.layout("id:ct-long-jump-pill"))).toEqual([301, 1308, 150, 33]);
  expect(b(app.layout("id:ct-long-jump-button"))).toEqual([302, 1309, 148, 31]);
  expect(app.texts("id:ct-long-jump-label")).toEqual(["Jump to latest"]);
  expect(app.accessibility("id:ct-long-jump-button")!.label).toBe("Jump to latest");
  expect(spa(app, "ct-long-jump-label")).toEqual(["#09090bff", 13, 500, 19.5]);
  const pillStyle = app.viewStyle("id:ct-long-jump-pill")!;
  expect(pillStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(pillStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(pillStyle.backgroundColor).toBeTruthy();
  expect(pillStyle.boxShadow).toBeTruthy();

  // Appending turns while unpinned does not yank the view; the pill stays.
  await app.press("id:ct-long-add");
  await app.waitUntil(() => app.shows("id:ct-long-msg-x1"), { timeout: 2000 });
  await app.wait(200);
  expect(b(app.layout("id:ct-long-content"))).toEqual([17, 876, 718, 740]);
  expect(app.shows("id:ct-long-jump")).toBe(true);
  expect(b(app.layout("id:ct-long-msg-x0"))).toEqual([33, 1479, 686, 42]);
  expect(b(app.layout("id:ct-long-msg-x1"))).toEqual([33, 1541, 686, 59]);

  // Pressing the pill scrolls to the latest turn and hides it.
  await app.press("id:ct-long-jump-button");
  await app.waitUntil(() => !app.shows("id:ct-long-jump"), { timeout: 2000 });
  await app.wait(250);
  expect(b(app.layout("id:ct-long-content"))).toEqual([17, 615, 718, 740]);

  // Appending while pinned keeps the thread stuck to the bottom.
  await app.press("id:ct-long-add");
  await app.waitUntil(() => app.shows("id:ct-long-msg-x3"), { timeout: 2000 });
  await app.wait(300);
  expect(b(app.layout("id:ct-long-content"))).toEqual([17, 474, 718, 881]);
  expect(app.shows("id:ct-long-jump")).toBe(false);
  expect(b(app.layout("id:ct-long-msg-x2"))).toEqual([33, 1218, 686, 42]);
  expect(b(app.layout("id:ct-long-msg-x3"))).toEqual([33, 1280, 686, 59]);

  // While streaming, the jump pill carries a spinner.
  await app.scroll("id:ct-stream-scroll", -120);
  await app.waitUntil(() => app.shows("id:ct-stream-jump"), { timeout: 2000 });
  await app.wait(150);
  expect(b(app.layout("id:ct-stream-jump-pill"))).toEqual([292, 1622, 168, 33]);
  expect(b(app.layout("id:ct-stream-jump-spinner"))).toEqual([307, 1633, 12, 12]);
  expect(app.texts("id:ct-stream-jump-label")).toEqual(["Jump to latest"]);
});

test("chat thread dark theme: panel, bubbles, pressed feedback fills and text tokens", async () => {
  const app = await open("./entries/chat-thread.tsx", {
    colorScheme: "dark",
    width: 800,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:ct-main-scroll", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:ct-main-feedback-up-m2");
  await app.waitUntil(() => app.accessibility("id:ct-main-feedback-up-m2")?.pressed === "true", {
    timeout: 2000,
  });
  await app.wait(100);

  const rootStyle = app.viewStyle("id:ct-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const userBubble = app.viewStyle("id:ct-main-bubble-m1")!;
  expect(typeof userBubble.backgroundColor).toBe("string");
  expect(userBubble.backgroundColor).toBeTruthy();
  expect(userBubble.backgroundColor).not.toBe("#fafafaff");
  expect(userBubble.backgroundColor).not.toBe("#ffffffff");
  expect(userBubble.cornerRadii).toEqual([22, 22, 22, 22]);
  const sysBubble = app.viewStyle("id:ct-main-system-sys")!;
  expect(sysBubble.backgroundColor).toBe(userBubble.backgroundColor);
  expect(sysBubble.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(sysBubble.borderColors).toEqual(["#ffffff0f", "#ffffff0f", "#ffffff0f", "#ffffff0f"]);
  expect(app.viewStyle("id:ct-main-feedback-up-m2")!.backgroundColor).toBe("#1b7f6529");
  expect(spa(app, "ct-main-system-text-sys")![0]).toBe("#b4b4baff");
  expect(spa(app, "ct-main-author-m1")![0]).toBe("#d4d4d8ff");
  expect(spa(app, "ct-main-ts-m1")![0]).toBe("#b4b4baff");
  expect(spa(app, "ct-main-text-m1")![0]).toBe("#fafafaff");
  expect(spa(app, "ct-main-branch-label-m2")![0]).toBe("#d4d4d8ff");
  expect(spa(app, "ct-main-regenerate-label-m2")![0]).toBe("#b4b4baff");
});
