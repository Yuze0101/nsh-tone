import { expect, open, test } from "nsh/test";

const AI_TEXT =
  "The 3.4.2 release ships on Thursday. Migration is automatic for workspaces on the current schema.";

test("ToneChatMessage renders system, user and assistant messages with Tone geometry and typography", async () => {
  const app = await open("./entries/chat-message.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Ada", { timeout: 3000 });
  await app.wait(300);

  // Column and system note: centred subtle pill, 13pt muted text.
  expect(app.layout("id:chat-column")).toMatchObject({ x: 20, width: 860 });
  expect(app.layout("id:cm-system")).toMatchObject({ x: 20, y: 64, width: 860, height: 30 });
  expect(app.layout("id:cm-system-pill")).toMatchObject({ x: 255, y: 64, width: 391, height: 30 });
  expect(app.layout("id:cm-system-pill-text")).toMatchObject({ x: 268, y: 69, width: 365, height: 20 });
  const pill = app.viewStyle("id:cm-system-pill")!;
  expect(pill.backgroundColor).toBe("#fafafaff");
  expect(pill.borderWidths).toEqual([1, 1, 1, 1]);
  expect(pill.borderColors![0]).toBe("#09090b0e");
  expect(pill.cornerRadii).toEqual([6, 6, 6, 6]);
  const sysSpan = app.spanStyle(
    "id:cm-system-pill-text >> text:Context compacted — 12 earlier messages summarized. >> nth=0",
  )!;
  expect(sysSpan.fontSize).toBe(13);
  expect(sysSpan.fontWeight).toBe(400);
  expect(sysSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(sysSpan.color).toBe("#505056ff");
  expect(app.accessibility("id:cm-system")!.name).toBe("Context compacted — 12 earlier messages summarized.");

  // User message: end-aligned header (author + avatar), max-w-xl 22pt bubble, footer.
  expect(app.layout("id:cm-user")).toMatchObject({ x: 20, y: 112, width: 860, height: 108 });
  expect(app.layout("id:cm-user-header")).toMatchObject({ x: 818, y: 112, width: 62, height: 24 });
  expect(app.layout("id:cm-user-author")).toMatchObject({ x: 822, y: 114, width: 22, height: 19 });
  expect(app.layout("id:cm-user-avatar")).toMatchObject({ x: 852, y: 112, width: 24, height: 24 });
  expect(app.layout("id:cm-user-avatar-el")).toMatchObject({ x: 852, y: 112, width: 24, height: 24 });
  expect(app.layout("id:cm-user-bubble")).toMatchObject({ x: 485, y: 142, width: 395, height: 44 });
  expect(app.layout("id:cm-user-bubble-text")).toMatchObject({ x: 501, y: 152, width: 363, height: 24 });
  const bubble = app.viewStyle("id:cm-user-bubble")!;
  expect(bubble.backgroundColor).toBe("#fafafaff");
  expect(bubble.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.layout("id:cm-user-footer")).toMatchObject({ x: 690, y: 192, width: 190, height: 28 });
  expect(app.layout("id:cm-user-copy")).toMatchObject({ x: 694, y: 192, width: 75, height: 28 });
  expect(app.layout("id:cm-user-actions")).toMatchObject({ x: 777, y: 192, width: 55, height: 28 });
  expect(app.layout("id:cm-user-edit")).toMatchObject({ x: 777, y: 192, width: 55, height: 28 });
  expect(app.layout("id:cm-user-timestamp")).toMatchObject({ x: 840, y: 196, width: 36, height: 20 });

  const bubbleSpan = app.spanStyle(
    "id:cm-user-bubble-text >> text:Explain the release timeline for Tone 3.4.2. >> nth=0",
  )!;
  expect(bubbleSpan.fontSize).toBe(15);
  expect(bubbleSpan.fontWeight).toBe(400);
  expect(bubbleSpan.lineHeight).toBeCloseTo(24.375, 1);
  expect(bubbleSpan.color).toBe("#09090bff");
  const authorSpan = app.spanStyle("id:cm-user-author >> text:Ada >> nth=0")!;
  expect(authorSpan.fontSize).toBe(13);
  expect(authorSpan.fontWeight).toBe(500);
  expect(authorSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(authorSpan.color).toBe("#323236ff");
  const tsSpan = app.spanStyle("id:cm-user-timestamp >> text:09:14 >> nth=0")!;
  expect(tsSpan.fontSize).toBe(13);
  expect(tsSpan.fontWeight).toBe(400);
  expect(tsSpan.lineHeight).toBeCloseTo(19.5, 1);
  expect(tsSpan.color).toBe("#505056ff");

  // User accessibility: composed name and nested buttons.
  const userAcc = app.accessibility("id:cm-user")!;
  expect(userAcc.name).toBe("Ada A Explain the release timeline for Tone 3.4.2. Copy Edit 09:14");
  expect(userAcc.children!.map((c) => `${c.role}:${c.label}`)).toEqual(["button:Copy", "button:Edit"]);
  expect(app.accessibility("id:cm-user-author")!.name).toBe("Ada");
  expect(app.accessibility("id:cm-user-timestamp")!.name).toBe("09:14");
  expect(app.accessibility("id:cm-user-copy")!.label).toBe("Copy");
  expect(app.accessibility("id:cm-user-edit")!.label).toBe("Edit");

  // Assistant message: header (avatar then author), meta slot, content, citations, footer.
  expect(app.layout("id:cm-ai")).toMatchObject({ x: 20, y: 238, width: 860, height: 151 });
  expect(app.layout("id:cm-ai-header")).toMatchObject({ x: 20, y: 238, width: 860, height: 24 });
  expect(app.layout("id:cm-ai-avatar")).toMatchObject({ x: 20, y: 238, width: 24, height: 24 });
  expect(app.layout("id:cm-ai-author")).toMatchObject({ x: 52, y: 240, width: 29, height: 20 });
  expect(app.layout("id:cm-ai-meta")).toMatchObject({ x: 20, y: 270, width: 860, height: 22 });
  expect(app.layout("id:cm-ai-meta-el")).toMatchObject({ x: 20, y: 270, width: 860, height: 22 });
  expect(app.layout("id:cm-ai-content")).toMatchObject({ x: 20, y: 300, width: 860, height: 25 });
  expect(app.layout("id:cm-ai-content-text")).toMatchObject({ x: 20, y: 300, width: 860, height: 25 });
  expect(app.layout("id:cm-ai-citations")).toMatchObject({ x: 20, y: 333, width: 860, height: 18 });
  expect(app.layout("id:cm-ai-cite-el")).toMatchObject({ x: 20, y: 335, width: 860, height: 16 });
  expect(app.layout("id:cm-ai-footer")).toMatchObject({ x: 20, y: 359, width: 860, height: 30 });
  expect(app.layout("id:cm-ai-copy")).toMatchObject({ x: 20, y: 361, width: 75, height: 28 });
  expect(app.layout("id:cm-ai-regenerate")).toMatchObject({ x: 103, y: 361, width: 118, height: 28 });
  expect(app.layout("id:cm-ai-actions")).toMatchObject({ x: 229, y: 361, width: 62, height: 28 });
  expect(app.layout("id:cm-ai-share")).toMatchObject({ x: 229, y: 361, width: 62, height: 28 });
  expect(app.layout("id:cm-ai-timestamp")).toMatchObject({ x: 844, y: 365, width: 36, height: 20 });
  expect(app.texts("id:cm-ai-meta-el")).toEqual(["Reasoning · 3 steps"]);
  expect(app.texts("id:cm-ai-cite-el")).toEqual(["Sources: handbook.md"]);

  const aiSpan = app.spanStyle(`id:cm-ai-content-text >> text:${AI_TEXT} >> nth=0`)!;
  expect(aiSpan.fontSize).toBe(15);
  expect(aiSpan.fontWeight).toBe(400);
  expect(aiSpan.lineHeight).toBe(25.5);
  expect(aiSpan.color).toBe("#09090bff");
  const aiAuthor = app.spanStyle("id:cm-ai-author >> text:Tone >> nth=0")!;
  expect(aiAuthor.fontSize).toBe(13);
  expect(aiAuthor.fontWeight).toBe(500);
  expect(aiAuthor.lineHeight).toBeCloseTo(19.5, 1);
  expect(aiAuthor.color).toBe("#323236ff");

  const aiAcc = app.accessibility("id:cm-ai")!;
  expect(aiAcc.name).toBe(
    `T Tone Reasoning · 3 steps ${AI_TEXT} Sources: handbook.md Copy Regenerate Share 09:14`,
  );
  expect(aiAcc.busy).toBe(false);
  expect(aiAcc.children!.map((c) => `${c.role}:${c.label}`)).toEqual([
    "button:Copy",
    "button:Regenerate",
    "button:Share",
  ]);
  expect(app.accessibility("id:cm-ai-timestamp")!.name).toBe("09:14");
  expect(app.shows("id:cm-ai-caret")).toBe(false);
});

test("ToneChatMessage shows the inline streaming caret, hides footer/error chrome and handles JSX content", async () => {
  const app = await open("./entries/chat-message.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Ada", { timeout: 3000 });
  await app.wait(300);

  // Aborted, not streaming: badge and footer are visible, caret absent.
  expect(app.layout("id:cm-stream")).toMatchObject({ x: 20, y: 407, width: 860, height: 93 });
  expect(app.layout("id:cm-stream-content")).toMatchObject({ x: 20, y: 407, width: 860, height: 25 });
  expect(app.layout("id:cm-stream-aborted-wrap")).toMatchObject({ x: 20, y: 440, width: 860, height: 22 });
  expect(app.layout("id:cm-stream-aborted")).toMatchObject({ x: 20, y: 440, width: 137, height: 22 });
  expect(app.layout("id:cm-stream-footer")).toMatchObject({ x: 20, y: 470, width: 860, height: 30 });
  expect(app.shows("id:cm-stream-caret")).toBe(false);
  expect(app.accessibility("id:cm-stream-aborted")!.name).toBe("Generation stopped");
  expect(app.accessibility("id:cm-stream")!.busy).toBe(false);

  // Streaming on: inline caret after the text, busy root, aborted badge and footer hidden.
  await app.press("id:toggle-stream");
  await app.waitUntil(() => app.shows("id:cm-stream-caret"), { timeout: 2000 });
  expect(app.texts("id:cm-log")[0]).toBe("retries 0 · actions 0 · streaming on");
  expect(app.layout("id:cm-stream")).toMatchObject({ x: 20, y: 407, width: 860, height: 25 });
  expect(app.layout("id:cm-stream-caret")).toMatchObject({ x: 234.5, y: 415, width: 2, height: 16 });
  const caret = app.viewStyle("id:cm-stream-caret")!;
  expect(caret.backgroundColor).toBe("#09090bff");
  expect(caret.cornerRadii).toEqual([1, 1, 1, 1]);
  expect(app.shows("id:cm-stream-footer")).toBe(false);
  expect(app.shows("id:cm-stream-aborted")).toBe(false);
  expect(app.texts("id:cm-stream-content-text")).toEqual(["Streaming migration steps…"]);
  expect(app.accessibility("id:cm-stream-content-text")!.name).toBe("Streaming migration steps…");
  const streamAcc = app.accessibility("id:cm-stream")!;
  expect(streamAcc.busy).toBe(true);
  expect(streamAcc.children!.map((c) => c.label)).toEqual(["Streaming migration steps…"]);

  // Streaming off restores the aborted badge and footer, removes the caret.
  await app.press("id:toggle-stream");
  await app.waitUntil(() => !app.shows("id:cm-stream-caret"), { timeout: 2000 });
  expect(app.shows("id:cm-stream-aborted")).toBe(true);
  expect(app.shows("id:cm-stream-footer")).toBe(true);
  expect(app.layout("id:cm-stream")).toMatchObject({ x: 20, y: 407, width: 860, height: 93 });

  // JSX content while streaming: renders as given and shows the block caret wrapper below it.
  expect(app.layout("id:cm-jsx")).toMatchObject({ x: 20, y: 746, width: 860, height: 42 });
  expect(app.layout("id:cm-jsx-el")).toMatchObject({ x: 20, y: 746, width: 860, height: 16 });
  expect(app.layout("id:cm-jsx-caret-wrap")).toMatchObject({ x: 20, y: 762, width: 860, height: 26 });
  expect(app.layout("id:cm-jsx-caret")).toMatchObject({ x: 24, y: 767, width: 2, height: 16 });
  expect(app.texts("id:cm-jsx-el")).toEqual(["Custom JSX content"]);
  expect(app.shows("id:cm-jsx-content-text")).toBe(false);
});

test("ToneChatMessage renders error alerts, localized zh chrome and runs copy/retry/action callbacks", async () => {
  const app = await open("./entries/chat-message.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Ada", { timeout: 3000 });
  await app.wait(300);

  // Default error: destructive alert with retry and timestamp-only footer (no Regenerate).
  expect(app.layout("id:cm-error")).toMatchObject({ x: 20, y: 518, width: 860, height: 113 });
  expect(app.layout("id:cm-error-content")).toMatchObject({ x: 20, y: 518, width: 860, height: 26 });
  expect(app.layout("id:cm-error-error")).toMatchObject({ x: 20, y: 552, width: 860, height: 50 });
  const alert = app.viewStyle("id:cm-error-error")!;
  expect(alert.backgroundColor).toBe("#fafafaff");
  expect(alert.borderColors![0]).toBe("#f4d1d2ff");
  expect(alert.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.layout("id:cm-error-error-icon")).toMatchObject({ x: 35, y: 569, width: 15, height: 15 });
  expect(app.layout("id:cm-error-error-row")).toMatchObject({ x: 60, y: 563, width: 805, height: 28 });
  expect(app.layout("id:cm-error-error-text")).toMatchObject({ x: 60, y: 566, width: 247, height: 22 });
  expect(app.layout("id:cm-error-retry")).toMatchObject({ x: 783, y: 563, width: 82, height: 28 });
  expect(app.layout("id:cm-error-footer")).toMatchObject({ x: 20, y: 610, width: 860, height: 21 });
  expect(app.layout("id:cm-error-timestamp")).toMatchObject({ x: 844, y: 612, width: 36, height: 19 });
  expect(app.shows("id:cm-error-regenerate")).toBe(false);
  expect(app.texts("id:cm-error-error-text")).toEqual(["Generation failed. Please retry."]);
  const errSpan = app.spanStyle("id:cm-error-error-text >> text:Generation failed. Please retry. >> nth=0")!;
  expect(errSpan.fontSize).toBe(14);
  expect(errSpan.fontWeight).toBe(400);
  expect(errSpan.lineHeight).toBeCloseTo(22.68, 1);
  expect(errSpan.color).toBe("#323236ff");
  const errAcc = app.accessibility("id:cm-error")!;
  expect(errAcc.name).toBe("Partial answer before the failure. Generation failed. Please retry. Retry 09:16");
  expect(errAcc.children![0]!.role).toBe("alert");
  expect(app.accessibility("id:cm-error-retry")!.label).toBe("Retry");

  // Explicit error text replaces the localized default and renders without retry/footer.
  expect(app.layout("id:cm-error-custom")).toMatchObject({ x: 20, y: 649, width: 860, height: 79 });
  expect(app.layout("id:cm-error-custom-error")).toMatchObject({ x: 20, y: 683, width: 860, height: 45 });
  expect(app.layout("id:cm-error-custom-error-text")).toMatchObject({ x: 60, y: 694, width: 224, height: 23 });
  expect(app.texts("id:cm-error-custom-error-text")).toEqual(["Upstream timed out after 30s."]);
  expect(app.shows("id:cm-error-custom-footer")).toBe(false);
  expect(app.shows("id:cm-error-custom-retry")).toBe(false);

  // Zh user message: header, bubble and footer geometry; localized copy label.
  expect(app.layout("id:cm-zh-user")).toMatchObject({ x: 20, y: 806, width: 860, height: 104 });
  expect(app.layout("id:cm-zh-user-header")).toMatchObject({ x: 864, y: 806, width: 16, height: 19 });
  expect(app.layout("id:cm-zh-user-author")).toMatchObject({ x: 868, y: 806, width: 8, height: 19 });
  expect(app.layout("id:cm-zh-user-bubble")).toMatchObject({ x: 782, y: 831, width: 98, height: 45 });
  expect(app.layout("id:cm-zh-user-bubble-text")).toMatchObject({ x: 798, y: 841, width: 66, height: 25 });
  expect(app.layout("id:cm-zh-user-footer")).toMatchObject({ x: 767, y: 882, width: 113, height: 28 });
  expect(app.layout("id:cm-zh-user-copy")).toMatchObject({ x: 771, y: 882, width: 61, height: 28 });
  expect(app.layout("id:cm-zh-user-timestamp")).toMatchObject({ x: 840, y: 886, width: 36, height: 20 });
  expect(app.texts("id:cm-zh-user-bubble-text")).toEqual(["总结一下发布说明"]);
  expect(app.accessibility("id:cm-zh-user-copy")!.label).toBe("复制");
  const zhAuthor = app.spanStyle("id:cm-zh-user-author >> text:林 >> nth=0")!;
  expect(zhAuthor.fontSize).toBe(13);
  expect(zhAuthor.fontWeight).toBe(500);
  expect(zhAuthor.color).toBe("#323236ff");

  // Zh assistant error: localized default copy and Retry.
  expect(app.layout("id:cm-zh-ai")).toMatchObject({ x: 20, y: 928, width: 860, height: 113 });
  expect(app.layout("id:cm-zh-ai-error")).toMatchObject({ x: 20, y: 961, width: 860, height: 50 });
  expect(app.layout("id:cm-zh-ai-error-text")).toMatchObject({ x: 60, y: 975, width: 70, height: 23 });
  expect(app.layout("id:cm-zh-ai-retry")).toMatchObject({ x: 804, y: 972, width: 61, height: 28 });
  expect(app.texts("id:cm-zh-ai-error-text")).toEqual(["生成失败，请重试。"]);
  expect(app.accessibility("id:cm-zh-ai-retry")!.label).toBe("重试");

  // Regenerate, Retry, footer actions and copy buttons fire their callbacks.
  await app.press("id:cm-ai-regenerate");
  await app.press("id:cm-error-retry");
  await app.press("id:cm-zh-ai-retry");
  await app.press("id:cm-user-edit");
  await app.press("id:cm-ai-share");
  await app.waitUntil(() => app.texts("id:cm-log")[0] === "retries 3 · actions 2 · streaming off", { timeout: 2000 });

  await app.press("id:cm-user-copy");
  await app.waitUntil(() => app.accessibility("id:cm-user-copy")?.label === "Copied", { timeout: 2000 });
  expect(app.clipboardItem()?.text).toBe("Explain the release timeline for Tone 3.4.2.");
  await app.press("id:cm-ai-copy");
  await app.waitUntil(() => app.accessibility("id:cm-ai-copy")?.label === "Copied", { timeout: 2000 });
  expect(app.clipboardItem()?.text).toBe(AI_TEXT);
  await app.press("id:cm-zh-user-copy");
  await app.waitUntil(() => app.accessibility("id:cm-zh-user-copy")?.label === "已复制", { timeout: 2000 });
  expect(app.clipboardItem()?.text).toBe("总结一下发布说明");
});

test("ToneChatMessage follows dark tokens for pills, bubbles, text, alerts and ghost buttons", async () => {
  const app = await open("./entries/chat-message.tsx", { colorScheme: "light", width: 900, height: 3000, platform: "linux" });
  await app.waitFor("text:Ada", { timeout: 3000 });
  await app.wait(300);

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:cm-user-bubble")?.backgroundColor === "#121213ff", { timeout: 2000 });
  const pill = app.viewStyle("id:cm-system-pill")!;
  expect(pill.backgroundColor).toBe("#121213ff");
  expect(pill.borderColors![0]).toBe("#ffffff0f");
  expect(app.viewStyle("id:cm-error-error")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:cm-error-error")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:cm-ai-regenerate")!.borderColors![0]).toBe("#00000000");
  expect(app.spanStyle(`id:cm-ai-content-text >> text:${AI_TEXT} >> nth=0`)!.color).toBe("#fafafaff");
  expect(
    app.spanStyle("id:cm-system-pill-text >> text:Context compacted — 12 earlier messages summarized. >> nth=0")!.color,
  ).toBe("#b4b4baff");
  expect(app.spanStyle("id:cm-ai-author >> text:Tone >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:cm-user-timestamp >> text:09:14 >> nth=0")!.color).toBe("#b4b4baff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:cm-user-bubble")?.backgroundColor === "#fafafaff", { timeout: 2000 });
  expect(app.viewStyle("id:cm-system-pill")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:cm-system-pill")!.borderColors![0]).toBe("#09090b0e");
  expect(app.viewStyle("id:cm-error-error")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.spanStyle(`id:cm-ai-content-text >> text:${AI_TEXT} >> nth=0`)!.color).toBe("#09090bff");
});
