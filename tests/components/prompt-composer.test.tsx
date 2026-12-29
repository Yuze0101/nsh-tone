import { expect, open, test } from "nsh/test";

test("TonePromptComposer renders the card, controls, mentions, attachments and context ring", async () => {
  const app = await open("./entries/prompt-composer.tsx", { colorScheme: "light", width: 900, height: 2200, platform: "linux" });
  await app.waitFor("text:GPT-5", { timeout: 3000 });
  await app.wait(300);

  // Main card: card surface, 14pt padding, mention bar, input and footer geometry.
  const root = app.viewStyle("id:pc-main")!;
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.borderWidths).toEqual([1, 1, 1, 1]);
  expect(root.borderColors![0]).toBe("#e8e8ebff");
  expect(root.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(root.boxShadow!.length).toBe(2);
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 144 });
  expect(app.layout("id:pc-main-mentions")).toMatchObject({ x: 35, y: 155, width: 490, height: 22 });
  expect(app.layout("id:pc-main-mention-m1")).toMatchObject({ x: 35, y: 155, width: 129, height: 22 });
  expect(app.layout("id:pc-main-mention-m1-label")).toMatchObject({ x: 62, y: 158, width: 73, height: 16 });
  expect(app.layout("id:pc-main-mention-m1-remove")).toMatchObject({ x: 141, y: 158, width: 16, height: 16 });
  const badge = app.viewStyle("id:pc-main-mention-m1")!;
  expect(badge.backgroundColor).toBe("#09090b0b");
  expect(badge.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(badge.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:pc-main-input")).toMatchObject({ x: 35, y: 185, width: 490, height: 44 });
  expect(app.layout("id:pc-main-footer")).toMatchObject({ x: 35, y: 237, width: 490, height: 32 });
  expect(app.layout("id:pc-main-attach")).toMatchObject({ x: 35, y: 241, width: 28, height: 28 });
  expect(app.layout("id:pc-main-attach-icon")).toMatchObject({ x: 42, y: 248, width: 14, height: 14 });
  expect(app.layout("id:pc-main-model-trigger")).toMatchObject({ x: 71, y: 241, width: 82, height: 28 });
  expect(app.layout("id:pc-main-context")).toMatchObject({ x: 161, y: 241, width: 60, height: 28 });
  expect(app.layout("id:pc-main-context-ring")).toMatchObject({ x: 169, y: 247, width: 16, height: 16 });
  expect(app.layout("id:pc-main-context-text")).toMatchObject({ x: 191, y: 245, width: 22, height: 20 });
  expect(app.layout("id:pc-main-send")).toMatchObject({ x: 497, y: 241, width: 28, height: 28 });
  expect(app.layout("id:pc-main-send-icon")).toMatchObject({ x: 504, y: 248, width: 14, height: 14 });
  const send = app.viewStyle("id:pc-main-send")!;
  expect(send.backgroundColor).toBe("#09090bff");
  expect(send.opacity).toBeCloseTo(0.45, 2);

  // Accessibility: controls, progressbar value and labels.
  expect(app.accessibility("id:pc-main")!.name).toBe("handbook.md GPT-5 42%");
  expect(app.accessibility("id:pc-main-input")!.label).toBe("Ask, type / command, or @mention...");
  const sendAcc = app.accessibility("id:pc-main-send")!;
  expect(sendAcc.role).toBe("button");
  expect(sendAcc.label).toBe("Send");
  expect(sendAcc.disabled).toBe(true);
  expect(app.accessibility("id:pc-main-attach")!.label).toBe("Add attachment");
  expect(app.accessibility("id:pc-main-model-trigger")!.label).toBe("Select model");
  const ctxAcc = app.accessibility("id:pc-main-context")!;
  expect(ctxAcc.role).toBe("progressbar");
  expect(ctxAcc.label).toBe("Context 42%");
  expect(ctxAcc.value).toBe("42%");
  expect(app.accessibility("id:pc-main-mention-m1-remove")!.label).toBe("Remove handbook.md");

  // Typography: 13/500 tabular context text, mono 12/600 mention label.
  const ctxText = app.spanStyle("id:pc-main-context-text >> text:42% >> nth=0")!;
  expect(ctxText.fontSize).toBe(13);
  expect(ctxText.fontWeight).toBe(500);
  expect(ctxText.lineHeight).toBeCloseTo(19.5, 1);
  expect(ctxText.color).toBe("#4c4c52ff");
  const mentionLabel = app.spanStyle("id:pc-main-mention-m1-label >> text:handbook.md >> nth=0")!;
  expect(mentionLabel.fontFamily).toContain("monospace");
  expect(mentionLabel.fontSize).toBe(12);
  expect(mentionLabel.fontWeight).toBe(600);
  expect(mentionLabel.lineHeight).toBe(16);
  expect(mentionLabel.color).toBe("#323236ff");

  // Footer accessory slot renders between the model picker and the context badge.
  expect(app.shows("id:pc-extra-accessory")).toBe(true);
  expect(app.texts("id:pc-extra-accessory")).toEqual(["Effort"]);
  const extraFooter = app.layout("id:pc-extra-footer")!;
  const extraAccessory = app.layout("id:pc-extra-accessory")!;
  expect(extraAccessory.x).toBeGreaterThan(app.layout("id:pc-extra-model-trigger")!.x);
  expect(extraAccessory.x).toBeLessThan(app.layout("id:pc-extra-context")!.x);
  expect(extraAccessory.y).toBeGreaterThanOrEqual(extraFooter.y);

  // Streaming card without mentions/attachments: 114 high; Send enabled (non-empty value).
  expect(app.layout("id:pc-stream")).toMatchObject({ x: 20, y: 296, width: 520, height: 114 });
  expect(app.layout("id:pc-stream-send")).toMatchObject({ x: 497, y: 367, width: 28, height: 28 });
  expect(app.accessibility("id:pc-stream-send")!.label).toBe("Send");
  expect(app.accessibility("id:pc-stream-send")!.disabled).toBe(false);
  expect(app.layout("id:pc-stream-context")).toMatchObject({ x: 35, y: 367, width: 60, height: 28 });
  expect(app.accessibility("id:pc-stream-context")!.label).toBe("Context 85%");
  expect(app.accessibility("id:pc-stream-context")!.value).toBe("85%");

  // Zh callback composer: attachments (image preview, file tile, audio tile), mentions, clamped context.
  expect(app.layout("id:pc-cb")).toMatchObject({ x: 20, y: 422, width: 520, height: 199 });
  expect(app.layout("id:pc-cb-attachments")).toMatchObject({ x: 35, y: 437, width: 490, height: 47 });
  expect(app.layout("id:pc-cb-attachment-img")).toMatchObject({ x: 35, y: 437, width: 155, height: 47 });
  expect(app.layout("id:pc-cb-attachment-img-preview")).toMatchObject({ x: 39, y: 447, width: 28, height: 28 });
  expect(app.accessibility("id:pc-cb-attachment-img-preview")!.label).toBe("diagram.png");
  expect(app.layout("id:pc-cb-attachment-doc")).toMatchObject({ x: 198, y: 437, width: 134, height: 47 });
  expect(app.layout("id:pc-cb-attachment-doc-icon")).toMatchObject({ x: 202, y: 447, width: 28, height: 28 });
  expect(app.layout("id:pc-cb-attachment-doc-file-icon")).toMatchObject({ x: 208, y: 453, width: 16, height: 16 });
  expect(app.layout("id:pc-cb-attachment-doc-name")).toMatchObject({ x: 238, y: 441, width: 58, height: 20 });
  expect(app.layout("id:pc-cb-attachment-doc-size")).toMatchObject({ x: 238, y: 461, width: 58, height: 19 });
  expect(app.layout("id:pc-cb-attachment-doc-remove")).toMatchObject({ x: 304, y: 451, width: 20, height: 20 });
  expect(app.layout("id:pc-cb-attachment-rec")).toMatchObject({ x: 340, y: 443, width: 134, height: 36 });
  expect(app.layout("id:pc-cb-attachment-rec-icon")).toMatchObject({ x: 344, y: 447, width: 28, height: 28 });
  expect(app.layout("id:pc-cb-attachment-rec-audio-icon")).toMatchObject({ x: 352, y: 454, width: 13, height: 13 });
  expect(app.layout("id:pc-cb-attachment-rec-name")).toMatchObject({ x: 380, y: 451, width: 58, height: 19 });
  const chip = app.viewStyle("id:pc-cb-attachment-doc")!;
  expect(chip.backgroundColor).toBe("#fafafaff");
  expect(chip.cornerRadii).toEqual([10, 10, 10, 10]);
  const docName = app.spanStyle("id:pc-cb-attachment-doc-name >> text:spec.pdf >> nth=0")!;
  expect(docName.fontSize).toBe(13);
  expect(docName.fontWeight).toBe(500);
  expect(docName.lineHeight).toBeCloseTo(19.5, 1);
  expect(docName.color).toBe("#09090bff");
  const docSize = app.spanStyle("id:pc-cb-attachment-doc-size >> text:1.2 MB >> nth=0")!;
  expect(docSize.fontSize).toBe(13);
  expect(docSize.fontWeight).toBe(400);
  expect(docSize.color).toBe("#4c4c52ff");

  expect(app.layout("id:pc-cb-mentions")).toMatchObject({ x: 35, y: 492, width: 490, height: 22 });
  expect(app.layout("id:pc-cb-mention-a")).toMatchObject({ x: 35, y: 492, width: 129, height: 22 });
  expect(app.layout("id:pc-cb-mention-b")).toMatchObject({ x: 170, y: 492, width: 116, height: 22 });
  expect(app.layout("id:pc-cb-mention-c")).toMatchObject({ x: 292, y: 492, width: 96, height: 22 });
  expect(app.layout("id:pc-cb-mention-d")).toMatchObject({ x: 394, y: 492, width: 83, height: 22 });
  expect(app.accessibility("id:pc-cb-mention-a")!.name).toBe("handbook.md");
  expect(app.layout("id:pc-cb-input")).toMatchObject({ x: 35, y: 522, width: 490, height: 44 });
  expect(app.layout("id:pc-cb-attach")).toMatchObject({ x: 35, y: 578, width: 28, height: 28 });
  expect(app.layout("id:pc-cb-context")).toMatchObject({ x: 71, y: 578, width: 67, height: 28 });
  expect(app.layout("id:pc-cb-context-text")).toMatchObject({ x: 101, y: 582, width: 29, height: 20 });
  expect(app.accessibility("id:pc-cb-input")!.label).toBe("输入任务、/ 命令或 @ 引用文件...");
  expect(app.accessibility("id:pc-cb-attach")!.label).toBe("添加附件");
  expect(app.accessibility("id:pc-cb-attachment-doc-remove")!.label).toBe("移除附件 spec.pdf");
  expect(app.accessibility("id:pc-cb-mention-a-remove")!.label).toBe("移除 handbook.md");
  const cbCtx = app.accessibility("id:pc-cb-context")!;
  expect(cbCtx.role).toBe("progressbar");
  expect(cbCtx.label).toBe("上下文 100%");
  expect(cbCtx.value).toBe("100%");
});

test("TonePromptComposer opens slash and mention menus, inserts selections and handles Enter/Escape", async () => {
  const app = await open("./entries/prompt-composer.tsx", { colorScheme: "light", width: 900, height: 2200, platform: "linux" });
  await app.waitFor("text:GPT-5", { timeout: 3000 });
  await app.wait(300);

  // Focus turns the border accent and swaps the card shadow for the 3pt input-focus halo.
  expect(app.viewStyle("id:pc-main")!.borderColors![0]).toBe("#e8e8ebff");
  await app.type("id:pc-main-input", "/sum");
  await app.waitFor("id:pc-main-menu", { timeout: 2000 });
  expect(app.viewStyle("id:pc-main")!.borderColors![0]).toBe("#09090bff");
  const focusShadow = app.viewStyle("id:pc-main")!.boxShadow!;
  expect(focusShadow.length).toBe(1);
  expect(focusShadow[0]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 3, color: "#09090b29" });

  // Slash menu: listbox label/heading, filtered options with selected state, glass surface, card grows in flow.
  const menuAcc = app.accessibility("id:pc-main-menu")!;
  expect(menuAcc.role).toBe("listbox");
  expect(menuAcc.label).toBe("Slash commands");
  expect(app.texts("id:pc-main-menu-heading")).toEqual(["Commands (/)"]);
  const opt0 = app.accessibility("id:pc-main-menu-option-0")!;
  expect(opt0.role).toBe("option");
  expect(opt0.name).toBe("/summarize Summarize the thread");
  expect(opt0.selected).toBe(true);
  expect(app.texts("id:pc-main-menu-option-0")).toEqual(["/summarizeSummarize the thread"]);
  expect(app.layout("id:pc-main-menu-option-0")).toMatchObject({ x: 42, y: 190, width: 476, height: 31 });
  expect(app.shows("id:pc-main-menu-option-1")).toBe(false);
  const menuStyle = app.viewStyle("id:pc-main-menu")!;
  expect(menuStyle.backgroundColor).toBe("#ffffffff");
  expect(menuStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(menuStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(menuStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:pc-main-menu")).toMatchObject({ x: 35, y: 155, width: 490, height: 73 });
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 225 });
  expect(app.texts("id:pc-main-log")[0]).toContain("text [/sum]");

  // Choosing an option inserts "/command " and closes the menu.
  await app.press("id:pc-main-menu-option-0");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("text [/summarize ]"), { timeout: 2000 });
  expect(app.shows("id:pc-main-menu")).toBe(false);
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 144 });
  expect(app.layout("id:pc-main-input")).toMatchObject({ x: 35, y: 185, width: 490, height: 44 });

  // Mention menu: all candidates, kind icon names, filtered by "hand", Enter commits the first option.
  await app.clear("id:pc-main-input");
  await app.type("id:pc-main-input", "@");
  await app.waitFor("id:pc-main-menu", { timeout: 2000 });
  expect(app.texts("id:pc-main-menu-heading")).toEqual(["Mentions (@)"]);
  const mentionMenu = app.accessibility("id:pc-main-menu")!;
  expect(mentionMenu.label).toBe("Mention suggestions");
  expect(mentionMenu.children!.map((c) => `${c.name}:${c.selected}`)).toEqual([
    "handbook.md file:true",
    "release-notes.md file:false",
    "summarize skill:false",
    "sync plugin:false",
    "format command:false",
  ]);
  expect(app.texts("id:pc-main-menu-option-0")).toEqual(["handbook.mdfile"]);
  await app.type("id:pc-main-input", "hand");
  await app.wait(150);
  expect(app.shows("id:pc-main-menu-option-0")).toBe(true);
  expect(app.shows("id:pc-main-menu-option-1")).toBe(false);
  expect(app.texts("id:pc-main-menu-option-0")).toEqual(["handbook.mdfile"]);
  await app.submit("id:pc-main-input");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("text [@handbook.md ]"), { timeout: 2000 });
  expect(app.texts("id:pc-main-log")[0]).toContain("sent 0");
  expect(app.shows("id:pc-main-menu")).toBe(false);

  // Pressing the second mention option inserts that candidate; unknown queries show no menu.
  await app.clear("id:pc-main-input");
  await app.type("id:pc-main-input", "@");
  await app.waitFor("id:pc-main-menu", { timeout: 2000 });
  await app.press("id:pc-main-menu-option-1");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("text [@release-notes.md ]"), { timeout: 2000 });
  expect(app.shows("id:pc-main-menu")).toBe(false);
  await app.clear("id:pc-main-input");
  await app.type("id:pc-main-input", "@zzz");
  await app.wait(150);
  expect(app.shows("id:pc-main-menu")).toBe(false);

  // Escape dismisses an open menu and blurs the input; plain Enter then submits the trimmed prompt.
  await app.clear("id:pc-main-input");
  await app.type("id:pc-main-input", "/rev");
  await app.waitFor("id:pc-main-menu", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.wait(200);
  expect(app.shows("id:pc-main-menu")).toBe(false);
  expect(app.texts("id:pc-main-log")[0]).toContain("text [/rev]");
  expect(app.viewStyle("id:pc-main")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:pc-main")!.boxShadow!.length).toBe(2);
  await app.type("id:pc-main-input", " hello");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("text [/rev hello]"), { timeout: 2000 });
  expect(app.accessibility("id:pc-main-send")!.disabled).toBe(false);
  await app.submit("id:pc-main-input");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("sent 1"), { timeout: 2000 });
  expect(app.texts("id:pc-main-log")[0]).toContain("action submit:/rev hello");
});

test("TonePromptComposer picks and pastes files, removes chips and mentions, switches models, stops streaming and auto-grows", async () => {
  const app = await open("./entries/prompt-composer.tsx", { colorScheme: "light", width: 900, height: 2200, platform: "linux" });
  await app.waitFor("text:GPT-5", { timeout: 3000 });
  await app.wait(300);
  const thumbUri = new URL("./assets/file-thumb.png", import.meta.url).href;

  // Attach control opens the NSH file picker with accept filters and adds the picked file as a chip.
  app.onPick(() => [{ name: "notes.md", type: "text/markdown", data: new Uint8Array(300) }]);
  await app.press("id:pc-main-attach");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("attachments notes.md"), { timeout: 2000 });
  const pickReq = app.picks()[app.picks().length - 1]!;
  expect(pickReq).toMatchObject({ kind: "files", multiple: true });
  expect(pickReq.filters).toEqual([{ name: "Supported files", extensions: ["md", "png"] }]);
  expect(app.texts("id:pc-main-log")[0]).toContain("action files:notes.md");
  expect(app.layout("id:pc-main-attachment-file-1")).toMatchObject({ x: 35, y: 155, width: 134, height: 47 });
  expect(app.texts("id:pc-main-attachment-file-1")).toEqual(["notes.md12 KB"]);
  expect(app.layout("id:pc-main-attachment-file-1-icon")).toMatchObject({ x: 39, y: 165, width: 28, height: 28 });

  // Pasting image files adds an image chip with a 28pt preview and accessible name.
  await app.paste("id:pc-main-input", { files: [thumbUri] });
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("attachments notes.md,file-thumb.png"), { timeout: 2000 });
  expect(app.texts("id:pc-main-log")[0]).toContain("action files:file-thumb.png");
  expect(app.layout("id:pc-main-attachment-file-2")).toMatchObject({ x: 177, width: 177, height: 47 });
  expect(app.layout("id:pc-main-attachment-file-2-preview")).toMatchObject({ x: 181, width: 28, height: 28 });
  expect(app.accessibility("id:pc-main-attachment-file-2-preview")!.label).toBe("file-thumb.png");
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 199 });

  // Removing an attachment and the mention chip updates the controlled lists and collapses the bars.
  await app.press("id:pc-main-attachment-file-1-remove");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("action remove-attachment:file-1"), { timeout: 2000 });
  expect(app.texts("id:pc-main-log")[0]).toContain("attachments file-thumb.png");
  await app.press("id:pc-main-mention-m1-remove");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("mentions none"), { timeout: 2000 });
  expect(app.texts("id:pc-main-log")[0]).toContain("action remove-mention:m1");
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 169 });

  // Model picker: radio menu rows, disabled option and selection.
  await app.press("id:pc-main-model-trigger");
  await app.waitFor("id:pc-main-model-menu-opt-claude", { timeout: 2000 });
  const claude = app.accessibility("id:pc-main-model-menu-opt-claude")!;
  expect(claude.role).toBe("menuitemradio");
  expect(claude.name).toBe("Claude Anthropic");
  expect(claude.checked).toBe("false");
  expect(app.accessibility("id:pc-main-model-menu-opt-legacy")!.disabled).toBe(true);
  await app.press("id:pc-main-model-menu-opt-claude");
  await app.waitUntil(() => (app.texts("id:pc-main-log")[0] ?? "").includes("model claude"), { timeout: 2000 });
  expect(app.texts("id:pc-main-log")[0]).toContain("action model:claude");
  expect(app.texts("id:pc-main-model-trigger")).toEqual(["Claude"]);

  // Streaming: the primary button turns to Stop with a square glyph; Stop or Escape calls onStop.
  expect(app.accessibility("id:pc-stream-send")!.label).toBe("Send");
  await app.press("id:toggle-stream");
  await app.waitUntil(() => app.accessibility("id:pc-stream-send")!.label === "Stop", { timeout: 2000 });
  expect(app.shows("id:pc-stream-send-icon")).toBe(false);
  expect(app.layout("id:pc-stream-stop-icon")).toMatchObject({ width: 10, height: 10 });
  await app.press("id:pc-stream-send");
  await app.waitUntil(() => app.texts("id:pc-stream-log")[0] === "streaming 0 · stopped 1", { timeout: 2000 });
  expect(app.accessibility("id:pc-stream-send")!.label).toBe("Send");
  await app.press("id:toggle-stream");
  await app.waitUntil(() => app.texts("id:pc-stream-log")[0] === "streaming 1 · stopped 1", { timeout: 2000 });
  await app.type("id:pc-stream-input", "x");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:pc-stream-log")[0] === "streaming 0 · stopped 2", { timeout: 2000 });

  // Zh callback composer: attach handler, removal labels, empty insertion with selection callbacks.
  await app.press("id:pc-cb-attach");
  await app.waitUntil(() => (app.texts("id:pc-cb-log")[0] ?? "").includes("action add-attachment"), { timeout: 2000 });
  await app.press("id:pc-cb-attachment-doc-remove");
  await app.waitUntil(() => (app.texts("id:pc-cb-log")[0] ?? "").includes("attachments diagram.png,memo.mp3"), { timeout: 2000 });
  expect(app.texts("id:pc-cb-log")[0]).toContain("action remove-attachment:doc");
  await app.press("id:pc-cb-mention-a-remove");
  await app.waitUntil(() => (app.texts("id:pc-cb-log")[0] ?? "").includes("mentions summarize,format,sync"), { timeout: 2000 });
  expect(app.texts("id:pc-cb-log")[0]).toContain("action remove-mention:a");
  await app.type("id:pc-cb-input", "/tr");
  await app.waitFor("id:pc-cb-menu", { timeout: 2000 });
  expect(app.texts("id:pc-cb-menu-heading")).toEqual(["命令 (/)"]);
  expect(app.accessibility("id:pc-cb-menu")!.label).toBe("斜杠命令");
  expect(app.accessibility("id:pc-cb-menu-option-0")!.name).toBe("/translate Translate selection");
  await app.press("id:pc-cb-menu-option-0");
  await app.waitUntil(() => (app.texts("id:pc-cb-log")[0] ?? "").includes("action slash:translate"), { timeout: 2000 });
  expect(app.texts("id:pc-cb-log")[0]).toContain("text []");
  await app.type("id:pc-cb-input", "@su");
  await app.waitFor("id:pc-cb-menu", { timeout: 2000 });
  expect(app.texts("id:pc-cb-menu-heading")).toEqual(["引用 (@)"]);
  expect(app.accessibility("id:pc-cb-menu")!.label).toBe("引用候选项");
  expect(app.texts("id:pc-cb-menu-option-0")).toEqual(["summarizeskill"]);
  await app.submit("id:pc-cb-input");
  await app.waitUntil(() => (app.texts("id:pc-cb-log")[0] ?? "").includes("action mention:summarize"), { timeout: 2000 });
  expect(app.texts("id:pc-cb-log")[0]).toContain("text []");

  // Auto-grow: 5 lines grow the input to 122 and the card to 247; clearing returns to 44 / 169.
  await app.clear("id:pc-main-input");
  await app.type("id:pc-main-input", "line1\nline2\nline3\nline4\nline5");
  await app.waitUntil(() => app.layout("id:pc-main-input")!.height > 100, { timeout: 2000 });
  expect(app.layout("id:pc-main-input")).toMatchObject({ x: 35, width: 490, height: 122 });
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 247 });
  await app.clear("id:pc-main-input");
  await app.waitUntil(() => app.layout("id:pc-main-input")!.height === 44, { timeout: 2000 });
  expect(app.layout("id:pc-main-input")).toMatchObject({ x: 35, width: 490, height: 44 });
  expect(app.layout("id:pc-main")).toMatchObject({ x: 20, y: 140, width: 520, height: 169 });
});

test("TonePromptComposer follows dark tokens for the card, chips, focus halo and glass menu", async () => {
  const app = await open("./entries/prompt-composer.tsx", { colorScheme: "light", width: 900, height: 2200, platform: "linux" });
  await app.waitFor("text:GPT-5", { timeout: 3000 });
  await app.wait(300);

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:pc-main")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(app.viewStyle("id:pc-main")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:pc-cb-attachment-doc")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:pc-cb-mention-a")!.backgroundColor).toBe("#ffffff13");
  expect(app.viewStyle("id:pc-cb-mention-a")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:pc-main-send")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:pc-main-context-text >> text:42% >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:pc-cb-attachment-doc-name >> text:spec.pdf >> nth=0")!.color).toBe("#fafafaff");

  // Dark focus halo: border turns `tone-accent` (near-white) with a 3pt translucent ring.
  await app.type("id:pc-main-input", "hi");
  await app.waitUntil(() => app.viewStyle("id:pc-main")?.borderColors?.[0] === "#fafafaff", { timeout: 2000 });
  const halo = app.viewStyle("id:pc-main")!.boxShadow!;
  expect(halo.length).toBe(1);
  expect(halo[0]).toMatchObject({ spread: 3, color: "#fafafa38" });

  // Dark glass completion menu: floating dark glass fill, 16pt corners, white translucent border, 4-layer shadow.
  await app.type("id:pc-cb-input", "/");
  await app.waitFor("id:pc-cb-menu", { timeout: 2000 });
  const menu = app.viewStyle("id:pc-cb-menu")!;
  expect(menu.backgroundColor).toBe("#1d1d20ff");
  expect(menu.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(menu.borderWidths).toEqual([1, 1, 1, 1]);
  expect(menu.borderColors![0]).toBe("#262629ff");
  expect(menu.boxShadow!.length).toBe(2);

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:pc-main")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  expect(app.viewStyle("id:pc-main")!.borderColors![0]).toBe("#e8e8ebff");
});
