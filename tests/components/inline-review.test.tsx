import { expect, open, test } from "nsh/test";
import {
  INLINE_REVIEW_ACTION_GAP,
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
  alphaOf,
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
  toneColor,
  tokenizeInlineReviewWords,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

const ORIGINAL = "maxRetries: 1, timeoutMs: 2000, keepAlive: false";
const PROPOSED = "maxRetries: 3, timeoutMs: 5000, keepAlive: true";
const RATIONALE_EN = "Keep-alive with bounded retries removes 92% of connection spikes.";

test("inline review foundation: constants, copy, confidence, word diff, href and look styles", () => {
  // Constants.
  expect(INLINE_REVIEW_DEFAULT_STATUS).toBe("pending");
  expect(INLINE_REVIEW_BODY_LEADING).toBe(1.68);
  expect(INLINE_REVIEW_META_PAD_X).toBe(16);
  expect(INLINE_REVIEW_META_PAD_Y).toBe(10);
  expect(INLINE_REVIEW_COMPACT_META_PAD_X).toBe(12);
  expect(INLINE_REVIEW_COMPACT_META_PAD_Y).toBe(8);
  expect(INLINE_REVIEW_BODY_PAD_X).toBe(16);
  expect(INLINE_REVIEW_BODY_PAD_Y).toBe(14);
  expect(INLINE_REVIEW_COMPACT_BODY_PAD_X).toBe(12);
  expect(INLINE_REVIEW_COMPACT_BODY_PAD_Y).toBe(10);
  expect(INLINE_REVIEW_META_GAP).toBe(8);
  expect(INLINE_REVIEW_STATUS_ICON_GAP).toBe(6);
  expect(INLINE_REVIEW_ACTION_GAP).toBe(6);
  expect(INLINE_REVIEW_SOURCE_GAP).toBe(4);
  expect(INLINE_REVIEW_SOURCE_MAX_WIDTH).toBe(180);
  expect(INLINE_REVIEW_SOURCE_LABEL_MAX_WIDTH).toBe(160);
  expect(INLINE_REVIEW_CONFIDENCE_SUCCESS_MIN).toBe(85);
  expect(INLINE_REVIEW_CONFIDENCE_WARNING_MIN).toBe(60);
  expect(INLINE_REVIEW_DIFF_PAD_X).toBe(4);
  expect(INLINE_REVIEW_DIFF_PAD_Y).toBe(2);
  expect(INLINE_REVIEW_DIFF_MARGIN_X).toBe(2);
  expect(INLINE_REVIEW_RATIONALE_MARGIN_TOP).toBe(8);
  expect(INLINE_REVIEW_RATIONALE_PAD_TOP).toBe(8);
  expect(INLINE_REVIEW_DIFF_MAX_CELLS).toBe(400_000);

  // Status resolution.
  expect(resolveInlineReviewStatus()).toBe("pending");
  expect(resolveInlineReviewStatus("pending")).toBe("pending");
  expect(resolveInlineReviewStatus("accepted")).toBe("accepted");
  expect(resolveInlineReviewStatus("reverted")).toBe("reverted");
  expect(resolveInlineReviewStatus("bogus")).toBe("pending");
  expect(resolveInlineReviewStatus(null)).toBe("pending");
  expect(resolveInlineReviewActiveStatus(undefined, "accepted")).toBe("accepted");
  expect(resolveInlineReviewActiveStatus("reverted", "accepted")).toBe("reverted");
  expect(resolveInlineReviewActiveStatus(undefined, "bogus")).toBe("pending");

  // Copy: English default, Chinese for any zh* tag.
  expect(resolveInlineReviewCopy()).toEqual({
    pendingLabel: "Suggested Edit",
    acceptedLabel: "Edit Applied",
    revertedLabel: "Reverted to Original",
    confidencePrefix: "Conf.",
    dismiss: "Dismiss",
    accept: "Accept",
    undo: "Undo",
    reapply: "Re-apply",
  });
  expect(resolveInlineReviewCopy("en")).toEqual(resolveInlineReviewCopy());
  expect(resolveInlineReviewCopy("zh")).toEqual({
    pendingLabel: "建议修改",
    acceptedLabel: "已应用修改",
    revertedLabel: "已恢复原文",
    confidencePrefix: "置信度",
    dismiss: "忽略",
    accept: "接受",
    undo: "一键撤回",
    reapply: "重新应用",
  });
  expect(resolveInlineReviewCopy("zh-CN").reapply).toBe("重新应用");
  expect(resolveInlineReviewStatusLabel("pending", "en")).toBe("Suggested Edit");
  expect(resolveInlineReviewStatusLabel("accepted", "en")).toBe("Edit Applied");
  expect(resolveInlineReviewStatusLabel("reverted", "en")).toBe("Reverted to Original");
  expect(resolveInlineReviewStatusLabel("bogus", "en")).toBe("Suggested Edit");
  expect(resolveInlineReviewStatusLabel("pending", "zh")).toBe("建议修改");
  expect(resolveInlineReviewStatusLabel("accepted", "zh")).toBe("已应用修改");
  expect(resolveInlineReviewStatusLabel("reverted", "zh")).toBe("已恢复原文");

  // Confidence normalization.
  expect(normalizeInlineReviewConfidence()).toBeNull();
  expect(normalizeInlineReviewConfidence(null)).toBeNull();
  expect(normalizeInlineReviewConfidence(Number.NaN)).toBeNull();
  expect(normalizeInlineReviewConfidence(Number.POSITIVE_INFINITY)).toBeNull();
  expect(normalizeInlineReviewConfidence(0)).toBe(0);
  expect(normalizeInlineReviewConfidence(0.96)).toBe(96);
  expect(normalizeInlineReviewConfidence(0.855)).toBe(86);
  expect(normalizeInlineReviewConfidence(1)).toBe(100);
  expect(normalizeInlineReviewConfidence(1.2)).toBe(1);
  expect(normalizeInlineReviewConfidence(55)).toBe(55);
  expect(normalizeInlineReviewConfidence(120)).toBe(100);
  expect(normalizeInlineReviewConfidence(-5)).toBe(0);
  expect(normalizeInlineReviewConfidence(0.7)).toBe(70);

  // Confidence tones and badge text.
  expect(resolveInlineReviewConfidenceTone()).toBe("neutral");
  expect(resolveInlineReviewConfidenceTone(null)).toBe("neutral");
  expect(resolveInlineReviewConfidenceTone(Number.NaN)).toBe("neutral");
  expect(resolveInlineReviewConfidenceTone(100)).toBe("success");
  expect(resolveInlineReviewConfidenceTone(85)).toBe("success");
  expect(resolveInlineReviewConfidenceTone(84)).toBe("warning");
  expect(resolveInlineReviewConfidenceTone(60)).toBe("warning");
  expect(resolveInlineReviewConfidenceTone(59)).toBe("neutral");
  expect(resolveInlineReviewConfidenceTone(0)).toBe("neutral");
  expect(formatInlineReviewConfidence(96, "en")).toBe("Conf. 96%");
  expect(formatInlineReviewConfidence(70, "zh-CN")).toBe("置信度 70%");
  expect(formatInlineReviewConfidence(100, "en")).toBe("Conf. 100%");
  expect(formatInlineReviewConfidence(0)).toBe("Conf. 0%");

  // Tokenization matches jsdiff diffWordsWithSpace granularity.
  expect(tokenizeInlineReviewWords("")).toEqual([]);
  expect(tokenizeInlineReviewWords("a b")).toEqual(["a", " ", "b"]);
  expect(tokenizeInlineReviewWords("maxRetries: 1, timeoutMs: 2000")).toEqual([
    "maxRetries",
    ":",
    " ",
    "1",
    ",",
    " ",
    "timeoutMs",
    ":",
    " ",
    "2000",
  ]);
  expect(tokenizeInlineReviewWords("a\nb")).toEqual(["a", "\n", "b"]);
  expect(tokenizeInlineReviewWords("a\r\nb")).toEqual(["a", "\r\n", "b"]);
  expect(tokenizeInlineReviewWords("  ")).toEqual(["  "]);
  expect(tokenizeInlineReviewWords("保留 原文")).toEqual(["保", "留", " ", "原", "文"]);

  // Word diff: config sample, punctuation, whitespace, reorder, CJK, edges.
  expect(computeInlineReviewDiff(ORIGINAL, PROPOSED)).toEqual([
    { kind: "equal", value: "maxRetries: " },
    { kind: "removed", value: "1" },
    { kind: "added", value: "3" },
    { kind: "equal", value: ", timeoutMs: " },
    { kind: "removed", value: "2000" },
    { kind: "added", value: "5000" },
    { kind: "equal", value: ", keepAlive: " },
    { kind: "removed", value: "false" },
    { kind: "added", value: "true" },
  ]);
  expect(computeInlineReviewDiff("pageCap: 50", "pageCap: 100")).toEqual([
    { kind: "equal", value: "pageCap: " },
    { kind: "removed", value: "50" },
    { kind: "added", value: "100" },
  ]);
  expect(computeInlineReviewDiff("The quick brown fox.", "The fast brown fox!")).toEqual([
    { kind: "equal", value: "The " },
    { kind: "removed", value: "quick" },
    { kind: "added", value: "fast" },
    { kind: "equal", value: " brown fox" },
    { kind: "removed", value: "." },
    { kind: "added", value: "!" },
  ]);
  expect(computeInlineReviewDiff("foo bar baz", "foo baz")).toEqual([
    { kind: "equal", value: "foo " },
    { kind: "removed", value: "bar " },
    { kind: "equal", value: "baz" },
  ]);
  expect(computeInlineReviewDiff("foo bar baz", "foo qux baz")).toEqual([
    { kind: "equal", value: "foo " },
    { kind: "removed", value: "bar" },
    { kind: "added", value: "qux" },
    { kind: "equal", value: " baz" },
  ]);
  expect(computeInlineReviewDiff("a b c", "a x y c")).toEqual([
    { kind: "equal", value: "a " },
    { kind: "removed", value: "b" },
    { kind: "added", value: "x" },
    { kind: "equal", value: " " },
    { kind: "added", value: "y " },
    { kind: "equal", value: "c" },
  ]);
  expect(computeInlineReviewDiff("cat dog", "dog cat")).toEqual([
    { kind: "removed", value: "cat " },
    { kind: "equal", value: "dog" },
    { kind: "added", value: " cat" },
  ]);
  expect(computeInlineReviewDiff("Hello brave new world", "Hello new brave world")).toEqual([
    { kind: "equal", value: "Hello " },
    { kind: "removed", value: "brave " },
    { kind: "equal", value: "new " },
    { kind: "added", value: "brave " },
    { kind: "equal", value: "world" },
  ]);
  expect(computeInlineReviewDiff("保留原文 与 新文本", "保留原文 与 修订文本")).toEqual([
    { kind: "equal", value: "保留原文 与 " },
    { kind: "removed", value: "新" },
    { kind: "added", value: "修订" },
    { kind: "equal", value: "文本" },
  ]);
  expect(computeInlineReviewDiff("same", "same")).toEqual([{ kind: "equal", value: "same" }]);
  expect(computeInlineReviewDiff("", "")).toEqual([]);
  expect(computeInlineReviewDiff("", "new")).toEqual([{ kind: "added", value: "new" }]);
  expect(computeInlineReviewDiff("old", "")).toEqual([{ kind: "removed", value: "old" }]);
  const hugeOld = Array.from({ length: 700 }, (_, i) => `old${i}`).join(" ");
  const hugeNew = Array.from({ length: 700 }, (_, i) => `new${i}`).join(" ");
  const huge = computeInlineReviewDiff(hugeOld, hugeNew);
  expect(huge.length).toBe(2);
  expect(huge[0]!.kind).toBe("removed");
  expect(huge[0]!.value).toBe(hugeOld);
  expect(huge[1]!.kind).toBe("added");
  expect(huge[1]!.value).toBe(hugeNew);

  // Safe href sanitizer.
  expect(sanitizeInlineReviewHref()).toBeUndefined();
  expect(sanitizeInlineReviewHref("")).toBeUndefined();
  expect(sanitizeInlineReviewHref("   ")).toBeUndefined();
  expect(sanitizeInlineReviewHref(" https://example.com/a ")).toBe("https://example.com/a");
  expect(sanitizeInlineReviewHref("http://example.com")).toBe("http://example.com");
  expect(sanitizeInlineReviewHref("mailto:a@b.com")).toBe("mailto:a@b.com");
  expect(sanitizeInlineReviewHref("tel:+123")).toBe("tel:+123");
  expect(sanitizeInlineReviewHref("/docs/a")).toBe("/docs/a");
  expect(sanitizeInlineReviewHref("#sec")).toBe("#sec");
  expect(sanitizeInlineReviewHref("?q=1")).toBe("?q=1");
  expect(sanitizeInlineReviewHref("./a")).toBe("./a");
  expect(sanitizeInlineReviewHref("../b")).toBe("../b");
  expect(sanitizeInlineReviewHref("//evil.com")).toBeUndefined();
  expect(sanitizeInlineReviewHref("/\\evil")).toBeUndefined();
  expect(sanitizeInlineReviewHref("javascript:alert(1)")).toBeUndefined();
  expect(sanitizeInlineReviewHref("data:text/html,x")).toBeUndefined();
  expect(sanitizeInlineReviewHref("ht\ntp://x")).toBe("http://x");

  // Rationale truthiness.
  expect(inlineReviewHasRationale()).toBe(false);
  expect(inlineReviewHasRationale("")).toBe(false);
  expect(inlineReviewHasRationale(null)).toBe(false);
  expect(inlineReviewHasRationale(false)).toBe(false);
  expect(inlineReviewHasRationale("why")).toBe(true);
  expect(inlineReviewHasRationale({ type: "View" })).toBe(true);

  // Look styles (light tokens, default density).
  const look = inlineReviewLook({ status: "pending", compact: false, style: { marginTop: 4 } });
  const root = rec(look.rootStyle);
  expect(root.width).toBe("100%");
  expect(root.flexDirection).toBe("column");
  expect(root.minWidth).toBe(0);
  expect(root.borderRadius).toBe(16);
  expect(root.borderCurve).toBe("continuous");
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.boxShadow).toBeTruthy();
  expect(root.overflow).toBe("hidden");
  expect(root.marginTop).toBe(4);
  const meta = rec(look.metaStyle);
  expect(meta.flexDirection).toBe("row");
  expect(meta.flexWrap).toBe("wrap");
  expect(meta.justifyContent).toBe("space-between");
  expect(meta.alignItems).toBe("center");
  expect(meta.gap).toBe(8);
  expect(meta.borderBottomWidth).toBe(1);
  expect(meta.borderBottomColor).toBe("#09090b0e");
  expect(meta.backgroundColor).toBe("#fafafaff");
  expect(meta.paddingHorizontal).toBe(16);
  expect(meta.paddingVertical).toBe(10);
  const compactLook = inlineReviewLook({ compact: true });
  expect(rec(compactLook.metaStyle).paddingHorizontal).toBe(12);
  expect(rec(compactLook.metaStyle).paddingVertical).toBe(8);
  expect(rec(compactLook.bodyStyle).paddingHorizontal).toBe(12);
  expect(rec(compactLook.bodyStyle).paddingVertical).toBe(10);
  const metaLeft = rec(look.metaLeftStyle);
  expect(metaLeft.flexDirection).toBe("row");
  expect(metaLeft.flexWrap).toBe("wrap");
  expect(metaLeft.gap).toBe(8);
  expect(metaLeft.flexShrink).toBe(1);
  expect(metaLeft.minWidth).toBe(0);
  const statusStyle = rec(look.statusStyle);
  expect(statusStyle.flexDirection).toBe("row");
  expect(statusStyle.gap).toBe(6);
  const statusLabel = rec(look.statusLabelStyle);
  expect(statusLabel.fontSize).toBe(14);
  expect(statusLabel.fontWeight).toBe(500);
  expect(statusLabel.lineHeight).toBe(21);
  expect(statusLabel.color).toBe("#09090bff");
  const actions = rec(look.metaActionsStyle);
  expect(actions.flexDirection).toBe("row");
  expect(actions.gap).toBe(6);
  expect(actions.flexShrink).toBe(0);
  const chip = rec(look.sourceChipStyle);
  expect(chip.flexDirection).toBe("row");
  expect(chip.alignItems).toBe("center");
  expect(chip.gap).toBe(4);
  expect(chip.borderRadius).toBe(6);
  expect(chip.borderWidth).toBe(1);
  expect(chip.borderColor).toBe("#e8e8ebff");
  expect(chip.backgroundColor).toBe("#ffffffff");
  expect(chip.paddingHorizontal).toBe(8);
  expect(chip.paddingVertical).toBe(2);
  expect(chip.maxWidth).toBe(180);
  const linkChip = rec(look.sourceLinkStyle);
  expect(linkChip.borderRadius).toBe(6);
  expect(linkChip.maxWidth).toBeUndefined();
  expect(linkChip.transitionProperty).toBe("border-color, color");
  expect(rec(look.sourceLinkHoverStyle).borderColor).toBe(toneColor("tone-border-hover"));
  expect(String(rec(look.sourceLinkFocusVisibleStyle).boxShadow)).toContain("0 0");
  const sourceLabel = rec(look.sourceLabelStyle);
  expect(sourceLabel.fontSize).toBe(13);
  expect(sourceLabel.lineHeight).toBe(19.5);
  expect(sourceLabel.color).toBe("#505056ff");
  expect(sourceLabel.numberOfLines).toBe(1);
  const linkLabel = rec(look.sourceLinkLabelStyle(false));
  expect(linkLabel.fontSize).toBe(13);
  expect(linkLabel.color).toBe("#323236ff");
  expect(linkLabel.maxWidth).toBe(160);
  expect(rec(look.sourceLinkLabelStyle(true)).color).toBe("#09090bff");
  expect(look.sourceIconTint(false)).toBe("#323236ff");
  expect(look.sourceIconTint(true)).toBe("#09090bff");
  const body = rec(look.bodyStyle);
  expect(body.paddingHorizontal).toBe(16);
  expect(body.paddingVertical).toBe(14);
  const bodyText = rec(look.bodyTextStyle);
  expect(bodyText.fontSize).toBe(14);
  expect(bodyText.fontWeight).toBe(400);
  expect(bodyText.lineHeight).toBeCloseTo(23.52, 2);
  expect(bodyText.color).toBe("#09090bff");
  expect(rec(inlineReviewLook({ status: "reverted" }).bodyTextStyle).color).toBe("#323236ff");
  expect(rec(inlineReviewLook({ status: "accepted" }).bodyTextStyle).color).toBe("#09090bff");
  const removed = rec(look.diffRemovedStyle);
  expect(removed.color).toBe("#bf2328ff");
  expect(removed.backgroundColor).toBe("#fdf1f2ff");
  expect(removed.borderRadius).toBe(6);
  expect(removed.marginHorizontal).toBe(2);
  expect(removed.paddingHorizontal).toBe(4);
  expect(removed.paddingVertical).toBe(2);
  expect(removed.textDecorationLine).toBe("line-through");
  expect(removed.textDecorationColor).toBe(alphaOf(toneColor("tone-danger"), 0.6));
  const added = rec(look.diffAddedStyle);
  expect(added.color).toBe("#156f57ff");
  expect(added.backgroundColor).toBe("#eef8f3ff");
  expect(added.borderRadius).toBe(6);
  expect(added.marginHorizontal).toBe(2);
  expect(added.paddingHorizontal).toBe(4);
  expect(added.paddingVertical).toBe(2);
  expect(added.textDecorationLine).toBe("none");
  const rationale = rec(look.rationaleStyle);
  expect(rationale.marginTop).toBe(8);
  expect(rationale.borderTopWidth).toBe(1);
  expect(rationale.borderTopColor).toBe("#09090b0e");
  expect(rationale.paddingTop).toBe(8);
  const rationaleText = rec(look.rationaleTextStyle);
  expect(rationaleText.fontSize).toBe(14);
  expect(rationaleText.lineHeight).toBe(21);
  expect(rationaleText.color).toBe("#505056ff");
  expect(look.ink).toBe("#09090bff");
  expect(look.secondaryInk).toBe("#323236ff");
  expect(look.mutedInk).toBe("#505056ff");
});

test("ToneInlineReview renders the pending diff, compact accepted strip, zh copy and equal sentence", async () => {
  const app = await open("./entries/inline-review.tsx", { colorScheme: "light", width: 560, height: 1600, platform: "linux" });
  await app.waitFor("id:ir-main-meta", { timeout: 3000 });
  await app.wait(200);

  // Main pending card: geometry, card paper, meta bar wrapping and actions.
  expect(app.layout("id:ir-main")).toMatchObject({ x: 16, y: 16, width: 528, height: 195 });
  const rootStyle = app.viewStyle("id:ir-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(rootStyle.boxShadow!.length).toBeGreaterThan(0);
  expect(app.layout("id:ir-main-meta")).toMatchObject({ x: 17, y: 17, width: 526, height: 83 });
  const metaStyle = app.viewStyle("id:ir-main-meta")!;
  expect(metaStyle.backgroundColor).toBe("#fafafaff");
  expect(metaStyle.borderWidths).toEqual([0, 0, 1, 0]);
  expect(metaStyle.borderColors![2]).toBe("#09090b0e");
  expect(app.layout("id:ir-main-meta-left")).toMatchObject({ x: 33, y: 27, width: 352, height: 26 });
  expect(app.layout("id:ir-main-status")).toMatchObject({ x: 33, y: 29, width: 127, height: 21 });
  expect(app.layout("id:ir-main-status-icon")).toMatchObject({ x: 33, y: 33, width: 13, height: 13 });
  expect(app.layout("id:ir-main-status-label")).toMatchObject({ x: 52, y: 29, width: 108, height: 21 });
  expect(app.texts("id:ir-main-status-label")).toEqual(["Suggested Edit"]);
  const statusSpan = app.spanStyle("id:ir-main-status-label >> text:Suggested Edit")!;
  expect(statusSpan.fontSize).toBe(14);
  expect(statusSpan.fontWeight).toBe(500);
  expect(statusSpan.lineHeight).toBe(21);
  expect(statusSpan.color).toBe("#09090bff");

  // Confidence badge: 86% → success tone, sm rounded badge, tabular digits.
  expect(app.layout("id:ir-main-confidence")).toMatchObject({ x: 168, y: 27, width: 69, height: 18 });
  expect(app.texts("id:ir-main-confidence")).toEqual(["Conf. 86%"]);
  const confStyle = app.viewStyle("id:ir-main-confidence")!;
  expect(confStyle.backgroundColor).toBe("#156f571f");
  expect(confStyle.borderColors).toEqual(["#cde8dbff", "#cde8dbff", "#cde8dbff", "#cde8dbff"]);
  expect(confStyle.cornerRadii).toEqual([6, 6, 6, 6]);
  const confSpan = app.spanStyle("id:ir-main-confidence >> text:Conf. 86%")!;
  expect(confSpan.fontSize).toBe(11);
  expect(confSpan.fontWeight).toBe(600);
  expect(confSpan.color).toBe("#156f57ff");
  expect(app.accessibility("id:ir-main-confidence")!.name).toBe("Conf. 86%");

  // Plain source chip (label only, no href): muted 13pt label, no link icon.
  expect(app.layout("id:ir-main-source")).toMatchObject({ x: 245, y: 27, width: 140, height: 26 });
  expect(app.layout("id:ir-main-source-label")).toMatchObject({ x: 254, y: 30, width: 122, height: 20 });
  expect(app.texts("id:ir-main-source")).toEqual(["client-pool.ts:42"]);
  expect(app.shows("id:ir-main-source-icon")).toBe(false);
  expect(app.accessibility("id:ir-main-source")!.name).toBe("client-pool.ts:42");
  expect(app.accessibility("id:ir-main-source")!.role).toBeUndefined();
  const sourceSpan = app.spanStyle("id:ir-main-source >> text:client-pool.ts:42")!;
  expect(sourceSpan.fontSize).toBe(13);
  expect(sourceSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(sourceSpan.color).toBe("#505056ff");

  // Actions wrap below the left group: ghost Dismiss + primary Accept.
  expect(app.layout("id:ir-main-actions")).toMatchObject({ x: 33, y: 61, width: 192, height: 28 });
  expect(app.layout("id:ir-main-revert")).toMatchObject({ x: 33, y: 61, width: 97, height: 28 });
  expect(app.layout("id:ir-main-accept")).toMatchObject({ x: 136, y: 61, width: 89, height: 28 });
  expect(app.texts("id:ir-main-revert")).toEqual(["Dismiss"]);
  expect(app.texts("id:ir-main-accept")).toEqual(["Accept"]);
  const revertAcc = app.accessibility("id:ir-main-revert")!;
  expect(revertAcc.role).toBe("button");
  expect(revertAcc.label).toBe("Dismiss");
  const acceptAcc = app.accessibility("id:ir-main-accept")!;
  expect(acceptAcc.role).toBe("button");
  expect(acceptAcc.label).toBe("Accept");

  // Body: 16/14 padding, 14pt / 1.68 leading sentence; removed and added spans carry danger/success chrome.
  expect(app.layout("id:ir-main-body")).toMatchObject({ x: 17, y: 100, width: 526, height: 110 });
  expect(app.layout("id:ir-main-text")).toMatchObject({ x: 33, y: 114, width: 494, height: 23 });
  const equalSpan = app.spanStyle("id:ir-main-text >> text:maxRetries: ")!;
  expect(equalSpan.fontSize).toBe(14);
  expect(equalSpan.fontWeight).toBe(400);
  expect(equalSpan.lineHeight).toBeCloseTo(23.52, 1);
  expect(equalSpan.color).toBe("#09090bff");
  expect(equalSpan.lineThrough).toBe(false);
  const removedSpan = app.spanStyle("id:ir-main-text >> text:1")!;
  expect(removedSpan.color).toBe("#bf2328ff");
  expect(removedSpan.backgroundColor).toBe("#fdf1f2ff");
  expect(removedSpan.lineThrough).toBe(true);
  expect(removedSpan.fontSize).toBe(14);
  const addedSpan = app.spanStyle("id:ir-main-text >> text:3")!;
  expect(addedSpan.color).toBe("#156f57ff");
  expect(addedSpan.backgroundColor).toBe("#eef8f3ff");
  expect(addedSpan.lineThrough).toBe(false);
  const removedFalse = app.spanStyle("id:ir-main-text >> text:false")!;
  expect(removedFalse.color).toBe("#bf2328ff");
  expect(removedFalse.lineThrough).toBe(true);
  const addedTrue = app.spanStyle("id:ir-main-text >> text:true")!;
  expect(addedTrue.color).toBe("#156f57ff");
  expect(addedTrue.lineThrough).toBe(false);

  // Rationale block under 8pt top margin, subtle top rule, 8pt top padding.
  expect(app.layout("id:ir-main-rationale")).toMatchObject({ x: 33, y: 145, width: 494, height: 51 });
  const rationaleStyle = app.viewStyle("id:ir-main-rationale")!;
  expect(rationaleStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(rationaleStyle.borderColors![0]).toBe("#09090b0e");
  expect(app.layout("id:ir-main-rationale-text")).toMatchObject({ x: 33, y: 154, width: 494, height: 42 });
  expect(app.texts("id:ir-main-rationale-text")).toEqual([RATIONALE_EN]);
  const rationaleSpan = app.spanStyle(
    `id:ir-main-rationale-text >> text:${RATIONALE_EN}`,
  )!;
  expect(rationaleSpan.fontSize).toBe(14);
  expect(rationaleSpan.lineHeight).toBe(21);
  expect(rationaleSpan.color).toBe("#505056ff");

  // Compact accepted strip: 12×8 meta, 12×10 body, neutral confidence, unsafe href falls back to plain chip, JSX rationale.
  expect(app.layout("id:ir-compact")).toMatchObject({ x: 16, y: 492, width: 528, height: 125 });
  expect(app.layout("id:ir-compact-meta")).toMatchObject({ x: 17, y: 493, width: 526, height: 45 });
  expect(app.layout("id:ir-compact-body")).toMatchObject({ x: 17, y: 538, width: 526, height: 78 });
  expect(app.texts("id:ir-compact-status-label")).toEqual(["Edit Applied"]);
  expect(app.texts("id:ir-compact-confidence")).toEqual(["Conf. 55%"]);
  const neutralConf = app.viewStyle("id:ir-compact-confidence")!;
  expect(neutralConf.backgroundColor).toBe("#09090b0b");
  expect(neutralConf.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.spanStyle("id:ir-compact-confidence >> text:Conf. 55%")!.color).toBe("#323236ff");
  expect(app.texts("id:ir-compact-source")).toEqual(["unsafe-source"]);
  expect(app.shows("id:ir-compact-source-icon")).toBe(false);
  expect(app.accessibility("id:ir-compact-source")!.role).toBeUndefined();
  expect(app.texts("id:ir-compact-text")).toEqual(["pageCap: 100"]);
  expect(app.shows("id:ir-compact-revert")).toBe(true);
  expect(app.texts("id:ir-compact-revert")).toEqual(["Undo"]);
  expect(app.shows("id:ir-compact-accept")).toBe(false);
  expect(app.shows("id:ir-compact-rationale")).toBe(true);
  expect(app.layout("id:ir-compact-rationale")).toMatchObject({ x: 29, y: 580, width: 502, height: 26 });
  expect(app.shows("id:ir-compact-rationale-node")).toBe(true);
  expect(app.texts("id:ir-compact-rationale-text")).toEqual(["Caps pages to keep responses fast."]);
  const compactRationaleSpan = app.spanStyle(
    "id:ir-compact-rationale-text >> text:Caps pages to keep responses fast.",
  )!;
  expect(compactRationaleSpan.color).toBe("#505056ff");

  // Chinese locale: 建议修改 + warning 70% badge + 忽略 / 接受.
  expect(app.texts("id:ir-zh-status-label")).toEqual(["建议修改"]);
  expect(app.texts("id:ir-zh-confidence")).toEqual(["置信度 70%"]);
  const warnConf = app.viewStyle("id:ir-zh-confidence")!;
  expect(warnConf.backgroundColor).toBe("#8a4f001f");
  expect(warnConf.borderColors).toEqual(["#eedfa4ff", "#eedfa4ff", "#eedfa4ff", "#eedfa4ff"]);
  expect(app.spanStyle("id:ir-zh-confidence >> text:置信度 70%")!.color).toBe("#8a4f00ff");
  expect(app.layout("id:ir-zh-actions")).toMatchObject({ x: 399, y: 644, width: 128, height: 28 });
  expect(app.texts("id:ir-zh-revert")).toEqual(["忽略"]);
  expect(app.texts("id:ir-zh-accept")).toEqual(["接受"]);
  expect(app.texts("id:ir-zh-rationale-text")).toEqual([
    "开启长连接与指数退避，可减少 92% 的瞬时连接抖动。",
  ]);
  expect(app.texts("id:ir-zh-rationale-text").length).toBe(1);
  const zhRationaleSpan = app.spanStyle(
    "id:ir-zh-rationale-text >> text:开启长连接与指数退避，可减少 92% 的瞬时连接抖动。",
  )!;
  expect(zhRationaleSpan.fontSize).toBe(14);
  expect(zhRationaleSpan.color).toBe("#505056ff");

  // Optional slots absent; identical texts yield a plain equal sentence.
  expect(app.shows("id:ir-unc-confidence")).toBe(false);
  expect(app.shows("id:ir-unc-source")).toBe(false);
  expect(app.shows("id:ir-unc-rationale")).toBe(false);
  expect(app.texts("id:ir-equal-text")).toEqual(["keepAlive: true"]);
  const equalOnly = app.spanStyle("id:ir-equal-text >> text:keepAlive: true")!;
  expect(equalOnly.color).toBe("#09090bff");
  expect(equalOnly.lineThrough).toBe(false);
  expect(equalOnly.backgroundColor).toBeUndefined();
});

test("ToneInlineReview controlled and uncontrolled accept/revert flows report callbacks", async () => {
  const app = await open("./entries/inline-review.tsx", { colorScheme: "light", width: 560, height: 1600, platform: "linux" });
  await app.waitFor("id:ir-main-meta", { timeout: 3000 });

  // Controlled: initial pending, source with safe https href renders as a link chip.
  expect(app.texts("id:ir-ctl-log")).toEqual(["pending | none"]);
  expect(app.texts("id:ir-ctl-status-label")).toEqual(["Suggested Edit"]);
  expect(app.texts("id:ir-ctl-confidence")).toEqual(["Conf. 96%"]);
  const linkAcc = app.accessibility("id:ir-ctl-source")!;
  expect(linkAcc.role).toBe("link");
  expect(linkAcc.label).toBe("client-pool.ts:42");
  expect(linkAcc.name).toBe("client-pool.ts:42");
  expect(app.shows("id:ir-ctl-source-icon")).toBe(true);
  expect(app.layout("id:ir-ctl-source-icon")!.width).toBe(11);
  expect(app.texts("id:ir-ctl-rationale-text")).toEqual([RATIONALE_EN]);

  // Accept: onStatusChange("accepted") + onAccept(proposed); body swaps to the proposal in ink; only Undo remains.
  await app.press("id:ir-ctl-accept");
  await app.waitUntil(
    () =>
      app.texts("id:ir-ctl-log")[0] ===
      `accepted | status:accepted ; accept:${PROPOSED}`,
    { timeout: 3000 }
  );
  expect(app.texts("id:ir-ctl-status-label")).toEqual(["Edit Applied"]);
  expect(app.texts("id:ir-ctl-text")).toEqual([PROPOSED]);
  const acceptedSpan = app.spanStyle(`id:ir-ctl-text >> text:${PROPOSED}`)!;
  expect(acceptedSpan.color).toBe("#09090bff");
  expect(acceptedSpan.lineThrough).toBe(false);
  expect(app.shows("id:ir-ctl-accept")).toBe(false);
  expect(app.shows("id:ir-ctl-revert")).toBe(true);
  expect(app.texts("id:ir-ctl-revert")).toEqual(["Undo"]);
  expect(app.accessibility("id:ir-ctl-revert")!.label).toBe("Undo");

  // Undo: onStatusChange("reverted") + onRevert(original); body shows original in secondary ink; only Re-apply remains.
  await app.press("id:ir-ctl-revert");
  await app.waitUntil(
    () =>
      app.texts("id:ir-ctl-log")[0] ===
      `reverted | status:accepted ; accept:${PROPOSED} ; status:reverted ; revert:${ORIGINAL}`,
    { timeout: 3000 }
  );
  expect(app.texts("id:ir-ctl-status-label")).toEqual(["Reverted to Original"]);
  expect(app.texts("id:ir-ctl-text")).toEqual([ORIGINAL]);
  const revertedSpan = app.spanStyle(`id:ir-ctl-text >> text:${ORIGINAL}`)!;
  expect(revertedSpan.color).toBe("#323236ff");
  expect(app.shows("id:ir-ctl-revert")).toBe(false);
  expect(app.shows("id:ir-ctl-accept")).toBe(true);
  expect(app.texts("id:ir-ctl-accept")).toEqual(["Re-apply"]);
  expect(app.accessibility("id:ir-ctl-accept")!.label).toBe("Re-apply");

  // Re-apply: accepted again, callbacks appended in order.
  await app.press("id:ir-ctl-accept");
  await app.waitUntil(
    () =>
      app.texts("id:ir-ctl-log")[0] ===
      `accepted | status:accepted ; accept:${PROPOSED} ; status:reverted ; revert:${ORIGINAL} ; status:accepted ; accept:${PROPOSED}`,
    { timeout: 3000 }
  );
  expect(app.texts("id:ir-ctl-status-label")).toEqual(["Edit Applied"]);
  expect(app.texts("id:ir-ctl-text")).toEqual([PROPOSED]);

  // Fixture reset returns to pending; diff spans return and Dismiss/Accept are back.
  await app.press("id:ir-ctl-reset");
  await app.waitUntil(() => app.texts("id:ir-ctl-log")[0] === "pending | none", { timeout: 3000 });
  expect(app.texts("id:ir-ctl-status-label")).toEqual(["Suggested Edit"]);
  expect(app.shows("id:ir-ctl-accept")).toBe(true);
  expect(app.shows("id:ir-ctl-revert")).toBe(true);
  expect(app.texts("id:ir-ctl-revert")).toEqual(["Dismiss"]);
  expect(app.spanStyle("id:ir-ctl-text >> text:1")!.lineThrough).toBe(true);
  expect(app.spanStyle("id:ir-ctl-text >> text:3")!.backgroundColor).toBe("#eef8f3ff");

  // Source link hover switches label/icon ink through hoverStyle + signal.
  await app.hover("id:ir-ctl-source");
  await app.waitUntil(
    () => app.spanStyle("id:ir-ctl-source-label >> text:client-pool.ts:42")!.color === "#09090bff",
    { timeout: 2000 }
  );

  // Uncontrolled: Dismiss reverts internally, Re-apply accepts, Undo reverts again (no parent state).
  expect(app.texts("id:ir-unc-status-label")).toEqual(["Suggested Edit"]);
  await app.press("id:ir-unc-revert");
  await app.waitUntil(() => app.texts("id:ir-unc-status-label")[0] === "Reverted to Original", {
    timeout: 3000,
  });
  expect(app.texts("id:ir-unc-text")).toEqual(["timeoutMs: 2000"]);
  expect(app.spanStyle("id:ir-unc-text >> text:timeoutMs: 2000")!.color).toBe("#323236ff");
  expect(app.shows("id:ir-unc-revert")).toBe(false);
  expect(app.texts("id:ir-unc-accept")).toEqual(["Re-apply"]);
  await app.press("id:ir-unc-accept");
  await app.waitUntil(() => app.texts("id:ir-unc-status-label")[0] === "Edit Applied", {
    timeout: 3000,
  });
  expect(app.texts("id:ir-unc-text")).toEqual(["timeoutMs: 5000"]);
  expect(app.spanStyle("id:ir-unc-text >> text:timeoutMs: 5000")!.color).toBe("#09090bff");
  expect(app.texts("id:ir-unc-revert")).toEqual(["Undo"]);
  await app.press("id:ir-unc-revert");
  await app.waitUntil(() => app.texts("id:ir-unc-status-label")[0] === "Reverted to Original", {
    timeout: 3000,
  });

  // Chinese uncontrolled flow: 忽略 → 已恢复原文 with 重新应用, then 接受 → 已应用修改 with 一键撤回.
  await app.press("id:ir-zh-revert");
  await app.waitUntil(() => app.texts("id:ir-zh-status-label")[0] === "已恢复原文", { timeout: 3000 });
  expect(app.texts("id:ir-zh-text")).toEqual([ORIGINAL]);
  expect(app.spanStyle(`id:ir-zh-text >> text:${ORIGINAL}`)!.color).toBe("#323236ff");
  expect(app.texts("id:ir-zh-accept")).toEqual(["重新应用"]);
  expect(app.shows("id:ir-zh-revert")).toBe(false);
  await app.press("id:ir-zh-accept");
  await app.waitUntil(() => app.texts("id:ir-zh-status-label")[0] === "已应用修改", { timeout: 3000 });
  expect(app.texts("id:ir-zh-text")).toEqual([PROPOSED]);
  expect(app.texts("id:ir-zh-revert")).toEqual(["一键撤回"]);
  expect(app.texts("id:ir-zh-accept").length).toBe(0);
});

test("ToneInlineReview resolves dark-theme tokens", async () => {
  const app = await open("./entries/inline-review.tsx", { colorScheme: "dark", width: 560, height: 1600, platform: "linux" });
  await app.waitFor("id:ir-main-meta", { timeout: 3000 });
  await app.wait(200);
  const rootStyle = app.viewStyle("id:ir-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rootStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  const metaStyle = app.viewStyle("id:ir-main-meta")!;
  expect(metaStyle.borderColors![2]).toBe("#ffffff0f");
  expect(app.spanStyle("id:ir-main-status-label >> text:Suggested Edit")!.color).toBe("#fafafaff");
  const removed = app.spanStyle("id:ir-main-text >> text:1")!;
  expect(removed.color).toBe("#ff9592ff");
  expect(removed.backgroundColor).toBe("#cf2e3329");
  expect(removed.lineThrough).toBe(true);
  const added = app.spanStyle("id:ir-main-text >> text:3")!;
  expect(added.color).toBe("#1fd8a4ff");
  expect(added.backgroundColor).toBe("#1b7f6529");
  expect(app.spanStyle(`id:ir-main-rationale-text >> text:${RATIONALE_EN}`)!.color).toBe("#b4b4baff");
  const rationaleStyle = app.viewStyle("id:ir-main-rationale")!;
  expect(rationaleStyle.borderColors![0]).toBe("#ffffff0f");
  const confStyle = app.viewStyle("id:ir-main-confidence")!;
  expect(confStyle.backgroundColor).toBe("#1fd8a41f");
  expect(confStyle.borderColors).toEqual(["#29a38357", "#29a38357", "#29a38357", "#29a38357"]);
  const sourceStyle = app.viewStyle("id:ir-main-source")!;
  expect(sourceStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
});
