import { expect, open, test } from "nsh/test";

const sleep = (ms = 180) => new Promise((r) => setTimeout(r, ms));

async function boot() {
  const app = await open("./entries/rich-text-editor.tsx", {
    colorScheme: "light",
    width: 1600,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("text:RichTextEditor fixtures", { timeout: 4000 });
  return app;
}

function textOf(app: any, id: string): string {
  return app.texts(`id:${id}`)[0] ?? "";
}

function textbox(app: any, id: string) {
  const node = app.accessibility(`id:${id}`);
  if (!node) return undefined;
  if (node.role === "textbox") return node;
  const find = (n: any): any => {
    if (!n) return undefined;
    if (n.role === "textbox") return n;
    for (const c of n.children ?? []) {
      const hit = find(c);
      if (hit) return hit;
    }
    return undefined;
  };
  return find(node);
}

function revOf(app: any, id: string): number {
  const m = /^rev:(\d+)$/.exec(textOf(app, id));
  return m ? Number(m[1]) : NaN;
}

function spanOf(app: any, selector: string) {
  return app.spanStyle(selector)!;
}

test("ToneRichTextEditor renders frames, labels, toolbar layout, placeholders and typography", async () => {
  const app = await boot();

  const texts = app.texts().join("|");
  for (const s of [
    "RichTextEditor fixtures",
    "Notes *",
    "Markdown supported",
    "Empty note",
    "Write your note…",
    "Narrow",
    "Locked",
    "Cannot edit",
    "Readonly",
    "Selectable but fixed",
    "Summary *",
    "Add a title",
    "Flagged",
    "Needs review",
    "Custom toolbar",
    "Custom placeholder",
    "No toolbar",
    "Quoted only",
    "Long",
    "HTML",
    "Rich heading",
    "Plain",
    "External",
    "Err flag",
    "Shown because only a flag",
  ]) {
    expect(texts).toContain(s);
  }
  // A string error replaces the description visually; error={true} keeps it.
  expect(texts).not.toContain("Server message");
  expect(app.layout("id:rt-invalid-description")).toBeNull();
  expect(app.layout("id:rt-invalid-error")).not.toBeNull();
  expect(app.layout("id:rt-errflag-error")).toBeNull();
  expect(app.layout("id:rt-errflag-description")).not.toBeNull();
  expect(app.accessibility("id:rt-invalid-error")!.role).toBe("alert");

  // Frame geometry: toolbar sits inside the frame above the document.
  const basicFrame = app.layout("id:rt-basic-frame")!;
  const basicToolbar = app.layout("id:rt-basic-toolbar")!;
  const basicEditor = app.layout("id:rt-basic-editor")!;
  expect(basicFrame.x).toBe(20);
  expect(basicFrame.width).toBe(420);
  expect(basicToolbar.x).toBe(21);
  expect(basicToolbar.width).toBe(418);
  expect(basicToolbar.y).toBe(basicFrame.y + 1);
  expect(basicEditor.y).toBe(basicToolbar.y + basicToolbar.height);
  expect(basicEditor.width).toBe(418);
  expect(basicFrame.height).toBe(basicToolbar.height + basicEditor.height + 2);
  expect(basicToolbar.height).toBe(67);
  expect(basicEditor.height).toBe(186);

  // Empty / short editors keep the 120pt minimum; the long one caps at maxHeight.
  expect(app.layout("id:rt-empty-editor")!.height).toBe(120);
  expect(app.layout("id:rt-minmax-editor")!.height).toBe(220);
  expect(app.layout("id:rt-minmax-frame")!.height).toBe(319);
  expect(textOf(app, "rt-basic-size")).not.toBe("size:none");

  // The toolbar wraps onto more rows as the editor narrows.
  expect(app.layout("id:rt-narrow-toolbar")!.height).toBe(97);
  expect(app.layout("id:rt-narrow-toolbar")!.height).toBeGreaterThan(basicToolbar.height);

  // Frame, toolbar and state tokens.
  let frame = app.viewStyle("id:rt-basic-frame")!;
  expect(frame.backgroundColor).toBe("#ffffffff");
  expect(frame.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(frame.borderWidths).toEqual([1, 1, 1, 1]);
  expect(frame.borderColors).toEqual(["#8c8c91ff", "#8c8c91ff", "#8c8c91ff", "#8c8c91ff"]);
  expect(frame.boxShadow?.length).toBe(1);
  const bar = app.viewStyle("id:rt-basic-toolbar")!;
  expect(bar.backgroundColor).toBe("#fafafaff");
  expect(bar.borderWidths).toEqual([0, 0, 1, 0]);
  expect(bar.borderColors?.[2]).toBe("#e8e8ebff");

  frame = app.viewStyle("id:rt-invalid-frame")!;
  expect(frame.borderColors?.[0]).toBe("#ce2d32ff");
  expect(frame.boxShadow?.length).toBe(1);
  expect(app.viewStyle("id:rt-flagged-frame")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:rt-errflag-frame")!.borderColors?.[0]).toBe("#ce2d32ff");
  const flaggedDesc = app.spanStyle("text:Needs review")!;
  expect(flaggedDesc.color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Markdown supported")!.color).toBe("#4c4c52ff");
  expect(app.spanStyle("text:Add a title")!.color).toBe("#bf2328ff");

  // Disabled frame dims; read-only frame does not.
  frame = app.viewStyle("id:rt-disabled-frame")!;
  expect(frame.opacity).toBe(0.5);
  expect(frame.backgroundColor).toBe("#09090b0a");
  expect(frame.borderColors?.[0]).toBe("#e8e8ebff");
  const readOnly = app.viewStyle("id:rt-readonly-frame")!;
  expect(readOnly.opacity).toBe(1);
  expect(readOnly.backgroundColor).toBe("#ffffffff");

  // Toolbar semantics and the custom action subset.
  const toolbar = app.accessibility("id:rt-basic-toolbar")!;
  expect(toolbar.role).toBe("toolbar");
  expect(toolbar.label).toBe("Formatting");
  expect(toolbar.children.map((c: any) => c.label)).toEqual(["Text style", "Blocks", "History"]);
  expect(toolbar.children[0].children.map((c: any) => c.label)).toEqual([
    "Bold",
    "Italic",
    "Underline",
    "Strikethrough",
    "Inline code",
  ]);
  expect(toolbar.children[1].children.map((c: any) => c.label)).toEqual([
    "Heading 1",
    "Heading 2",
    "Heading 3",
    "Bullet list",
    "Numbered list",
    "Blockquote",
    "Code block",
  ]);
  expect(toolbar.children[2].children.map((c: any) => c.label)).toEqual(["Undo", "Redo"]);
  expect(app.accessibility("id:rt-basic-undo")!.disabled).toBe(true);
  expect(app.accessibility("id:rt-basic-redo")!.disabled).toBe(true);

  const customBar = app.accessibility("id:rt-custom-toolbar")!;
  expect(customBar.children.map((c: any) => c.children.map((b: any) => b.label))).toEqual([
    ["Bold", "Italic"],
    ["Heading 2"],
    ["Undo"],
  ]);
  expect(app.layout("id:rt-custom-heading1")).toBeNull();
  expect(app.layout("id:rt-custom-heading3")).toBeNull();
  expect(app.layout("id:rt-custom-bold")).not.toBeNull();
  expect(app.layout("id:rt-custom-heading2")).not.toBeNull();
  expect(app.layout("id:rt-custom-undo")).not.toBeNull();
  expect(app.layout("id:rt-notoolbar-toolbar")).toBeNull();

  // Accessible names and document values.
  expect(textbox(app, "rt-basic-editor").label).toBe("Notes");
  expect(textbox(app, "rt-basic-editor").value).toBe("Notes\nStart bold and italic text.\none\ntwo\nquoted");
  expect(textbox(app, "rt-empty-editor").label).toBe("Empty note");
  expect(textbox(app, "rt-empty-editor").value).toBe("");
  expect(textbox(app, "rt-custom-editor").label).toBe("Custom editor");
  expect(textbox(app, "rt-custom-editor").value).toBe("");
  expect(textbox(app, "rt-text-editor").value).toBe("Plain text\nSecond line");
  expect(textbox(app, "rt-html-editor").value).toBe("Rich heading\nHello HTML em under strike code link world");
  expect(textbox(app, "rt-external-editor").label).toBe("External");
  expect(textbox(app, "rt-external-editor").value).toBe("External\nOpen boldword and tail.");
  expect(app.texts().some((t: string) => t.includes("Custom placeholder"))).toBe(true);
  expect(app.texts().some((t: string) => t.includes("Write your note…"))).toBe(true);

  // Typography: heading levels, paragraph ink and muted quote.
  let s = spanOf(app, "id:rt-basic-editor >> text:Notes");
  expect(s.fontSize).toBe(24);
  expect(s.lineHeight).toBe(32);
  expect(s.fontWeight).toBe(600);
  expect(s.color).toBe("#09090bff");
  s = spanOf(app, "id:rt-basic-editor >> text:Start bold and italic text.");
  expect(s.fontSize).toBe(14);
  expect(s.lineHeight).toBe(22);
  expect(s.fontWeight).toBe(400);
  expect(s.color).toBe("#09090bff");
  expect(spanOf(app, "id:rt-basic-editor >> text:bold").fontWeight).toBe(600);
  expect(spanOf(app, "id:rt-basic-editor >> text:italic").italic).toBe(true);
  s = spanOf(app, "id:rt-basic-editor >> text:quoted");
  expect(s.color).toBe("#4c4c52ff");
  expect(s.fontSize).toBe(14);
  expect(spanOf(app, "id:rt-basic-editor >> text:one").fontSize).toBe(14);
  expect(app.layout("text:quoted")!.x).toBe(47);
  expect(app.layout("text:Quoted only")!.x).toBe(47);

  // Long document: H1, H2, list, quote, code block.
  s = spanOf(app, "id:rt-minmax-editor >> text:Long note");
  expect(s.fontSize).toBe(24);
  expect(s.lineHeight).toBe(32);
  expect(s.fontWeight).toBe(600);
  s = spanOf(app, "id:rt-minmax-editor >> text:Section");
  expect(s.fontSize).toBe(20);
  expect(s.lineHeight).toBe(28);
  expect(s.fontWeight).toBe(600);
  s = spanOf(app, "id:rt-minmax-editor >> text:const answer = 42;");
  expect(s.fontSize).toBe(13);
  expect(s.lineHeight).toBe(20);
  expect(String(s.fontFamily)).toContain("ui-monospace");
  expect(spanOf(app, "text:A quoted line that also takes room in the document.").color).toBe("#4c4c52ff");

  // HTML marks: bold, italic, underline, strike, inline code and link.
  s = spanOf(app, "id:rt-html-editor >> text:Rich heading");
  expect(s.fontSize).toBe(20);
  expect(s.lineHeight).toBe(28);
  expect(s.fontWeight).toBe(600);
  expect(spanOf(app, "id:rt-html-editor >> text:HTML").fontWeight).toBe(600);
  expect(spanOf(app, "id:rt-html-editor >> text:em").italic).toBe(true);
  expect(spanOf(app, "id:rt-html-editor >> text:under").underline).toBe(true);
  expect(spanOf(app, "id:rt-html-editor >> text:strike").lineThrough).toBe(true);
  s = spanOf(app, "id:rt-html-editor >> text:code");
  expect(String(s.fontFamily)).toContain("ui-monospace");
  expect(s.fontSize).toBe(13);
  s = spanOf(app, "id:rt-html-editor >> text:link");
  expect(s.color).toBe("#1d5796ff");
  expect(s.underline).toBe(true);
});

test("ToneRichTextEditor focuses, toggles stored marks, types, undoes/redoes and respects disabled/read-only", async () => {
  const app = await boot();

  // Initial state: neutral frame, no history.
  expect(app.viewStyle("id:rt-basic-frame")!.borderColors![0]).toBe("#8c8c91ff");
  expect(app.viewStyle("id:rt-basic-frame")!.boxShadow!.length).toBe(1);
  expect(app.accessibility("id:rt-basic-bold")!.pressed).toBe("false");
  expect(app.accessibility("id:rt-basic-undo")!.disabled).toBe(true);
  expect(app.accessibility("id:rt-basic-redo")!.disabled).toBe(true);
  expect(textOf(app, "rt-basic-focus-log")).toBe("focus:none");

  // Clicking into the editor takes focus and draws the accent ring.
  await app.press("text:Start bold and italic text.");
  await app.waitUntil(() => textOf(app, "rt-basic-focus-log") === "focus:focus", { timeout: 2000 });
  let frame = app.viewStyle("id:rt-basic-frame")!;
  expect(frame.borderColors![0]).toBe("#09090bff");
  expect(frame.boxShadow!.length).toBe(2);
  expect(frame.boxShadow![1]!.spread).toBe(3);

  // Bold at a caret sets the stored mark; typed text carries it.
  await app.press("id:rt-basic-bold");
  await app.waitUntil(() => app.accessibility("id:rt-basic-bold")!.pressed === "true", { timeout: 2000 });
  await sleep(250);

  const rev1 = revOf(app, "rt-basic-rev");
  await app.type("label:Notes", "X");
  await app.waitUntil(() => String(textbox(app, "rt-basic-editor").value).includes("textX."), { timeout: 2000 });
  await app.waitUntil(() => revOf(app, "rt-basic-rev") > rev1, { timeout: 2000 });
  expect(spanOf(app, "id:rt-basic-editor >> text:X").fontWeight).toBe(600);
  expect(app.accessibility("id:rt-basic-undo")!.disabled).toBe(false);
  expect(app.accessibility("id:rt-basic-redo")!.disabled).toBe(true);
  expect(textbox(app, "rt-basic-editor").value).toBe("Notes\nStart bold and italic textX.\none\ntwo\nquoted\n");

  // Undo removes the typed X; redo puts it back.
  await app.press("id:rt-basic-undo");
  await app.waitUntil(
    () => textbox(app, "rt-basic-editor").value === "Notes\nStart bold and italic text.\none\ntwo\nquoted\n",
    { timeout: 2000 },
  );
  expect(app.accessibility("id:rt-basic-redo")!.disabled).toBe(false);
  await app.press("id:rt-basic-redo");
  await app.waitUntil(() => String(textbox(app, "rt-basic-editor").value).includes("textX."), { timeout: 2000 });
  expect(app.accessibility("id:rt-basic-redo")!.disabled).toBe(true);

  // Blur via the forwarded ref drops the ring; focus brings it back.
  await app.press("id:rt-basic-blur");
  await app.waitUntil(() => textOf(app, "rt-basic-focus-log").endsWith("blur"), { timeout: 2000 });
  frame = app.viewStyle("id:rt-basic-frame")!;
  expect(frame.borderColors![0]).toBe("#8c8c91ff");
  expect(frame.boxShadow!.length).toBe(1);
  await app.press("id:rt-basic-focus");
  await app.waitUntil(() => textOf(app, "rt-basic-focus-log").endsWith("focus"), { timeout: 2000 });
  expect(app.viewStyle("id:rt-basic-frame")!.borderColors![0]).toBe("#09090bff");

  // Disabled: toolbar controls report disabled and refuse presses.
  expect(app.accessibility("id:rt-disabled-bold")!.disabled).toBe(true);
  expect(app.accessibility("id:rt-disabled-undo")!.disabled).toBe(true);
  expect(app.layout("id:rt-disabled-toolbar")).not.toBeNull();
  let code = "";
  try {
    await app.press("id:rt-disabled-bold");
  } catch (e: any) {
    code = e?.code ?? String(e);
  }
  expect(code).toBe("ERR_NSH_TEST_DISABLED");
  expect(textbox(app, "rt-disabled-editor").value).toBe("Locked\nRead only");

  // Read-only: toolbar controls disabled; typing leaves the document unchanged.
  expect(app.accessibility("id:rt-readonly-bold")!.disabled).toBe(true);
  expect(app.accessibility("id:rt-readonly-undo")!.disabled).toBe(true);
  try {
    await app.type("label:Readonly", "Nope");
  } catch {}
  await sleep(250);
  expect(textbox(app, "rt-readonly-editor").value).toBe("Read only content");
  try {
    await app.type("label:Locked", "Nope");
  } catch {}
  await sleep(250);
  expect(textbox(app, "rt-disabled-editor").value).toBe("Locked\nRead only");
});

test("ToneRichTextEditor block toolbar toggles headings, lists, quotes and code blocks", async () => {
  const app = await boot();
  await app.press("text:Start bold and italic text.");
  await sleep();

  // Heading 1 / Heading 2 toggle the selected paragraph.
  await app.press("id:rt-basic-heading1");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").fontSize === 24, { timeout: 2000 });
  let s = spanOf(app, "text:Start bold and italic text.");
  expect(s.lineHeight).toBe(32);
  expect(s.fontWeight).toBe(600);
  expect(app.accessibility("id:rt-basic-heading1")!.pressed).toBe("true");
  await app.press("id:rt-basic-heading1");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").fontSize === 14, { timeout: 2000 });
  expect(app.accessibility("id:rt-basic-heading1")!.pressed).toBe("false");
  await app.press("id:rt-basic-heading2");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").fontSize === 20, { timeout: 2000 });
  expect(spanOf(app, "text:Start bold and italic text.").lineHeight).toBe(28);
  expect(app.accessibility("id:rt-basic-heading2")!.pressed).toBe("true");
  await app.press("id:rt-basic-heading2");
  await sleep();

  // Bullet and numbered lists.
  await app.press("id:rt-basic-bulletList");
  await app.waitUntil(() => app.accessibility("id:rt-basic-bulletList")!.pressed === "true", { timeout: 2000 });
  await app.press("id:rt-basic-bulletList");
  await app.waitUntil(() => app.accessibility("id:rt-basic-bulletList")!.pressed === "false", { timeout: 2000 });
  await app.press("id:rt-basic-orderedList");
  await app.waitUntil(() => app.accessibility("id:rt-basic-orderedList")!.pressed === "true", { timeout: 2000 });
  await app.press("id:rt-basic-orderedList");
  await app.waitUntil(() => app.accessibility("id:rt-basic-orderedList")!.pressed === "false", { timeout: 2000 });

  // Blockquote mutes the text and indents it by 14pt.
  await app.press("id:rt-basic-blockquote");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").color === "#4c4c52ff", { timeout: 2000 });
  expect(app.accessibility("id:rt-basic-blockquote")!.pressed).toBe("true");
  expect(app.layout("text:Start bold and italic text.")!.x).toBe(47);
  await app.press("id:rt-basic-blockquote");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").color === "#09090bff", { timeout: 2000 });
  expect(app.accessibility("id:rt-basic-blockquote")!.pressed).toBe("false");
  expect(app.layout("text:Start bold and italic text.")!.x).toBe(33);

  // Code block switches the line to mono 13/20 and back.
  await app.press("id:rt-basic-codeBlock");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").fontSize === 13, { timeout: 2000 });
  s = spanOf(app, "text:Start bold and italic text.");
  expect(s.lineHeight).toBe(20);
  expect(String(s.fontFamily)).toContain("ui-monospace");
  expect(app.accessibility("id:rt-basic-codeBlock")!.pressed).toBe("true");
  await app.press("id:rt-basic-codeBlock");
  await app.waitUntil(() => spanOf(app, "text:Start bold and italic text.").fontSize === 14, { timeout: 2000 });
  expect(app.accessibility("id:rt-basic-codeBlock")!.pressed).toBe("false");

  // Existing quote: active when clicked, lifts and wraps again.
  await app.press("text:quoted");
  await sleep();
  expect(app.accessibility("id:rt-basic-blockquote")!.pressed).toBe("true");
  expect(app.layout("text:quoted")!.x).toBe(47);
  await app.press("id:rt-basic-blockquote");
  await sleep();
  expect(app.accessibility("id:rt-basic-blockquote")!.pressed).toBe("false");
  expect(app.layout("text:quoted")!.x).toBe(33);
  expect(spanOf(app, "id:rt-basic-editor >> text:quoted").color).toBe("#09090bff");
  await app.press("id:rt-basic-blockquote");
  await sleep();
  expect(app.accessibility("id:rt-basic-blockquote")!.pressed).toBe("true");
  expect(app.layout("text:quoted")!.x).toBe(47);

  // Existing bullet list item: lift off and re-wrap.
  await app.press("text:two");
  await sleep();
  expect(app.accessibility("id:rt-basic-bulletList")!.pressed).toBe("true");
  await app.press("id:rt-basic-bulletList");
  await sleep();
  expect(app.accessibility("id:rt-basic-bulletList")!.pressed).toBe("false");
  await app.press("id:rt-basic-bulletList");
  await sleep();
  expect(app.accessibility("id:rt-basic-bulletList")!.pressed).toBe("true");
});

test("ToneRichTextEditor drives an external session and reflects every toolbar command", async () => {
  const app = await boot();
  const md = () => textOf(app, "rt-ext-md");
  const state = () => textOf(app, "rt-ext-state");
  const sel = () => textOf(app, "rt-ext-sel");
  const rev = () => Number(textOf(app, "rt-ext-rev").replace("rev:", ""));
  const press = async (id: string) => {
    await app.press(`id:${id}`);
    await sleep();
  };

  expect(md()).toBe("md:# External\\n\\nOpen **boldword** and tail.\\n");
  expect(state()).toBe("state:h1;u0;r0");
  expect(sel()).toBe("sel:1-1");
  expect(rev()).toBe(0);
  expect(app.accessibility("id:rt-external-heading1")!.pressed).toBe("true");
  expect(app.accessibility("id:rt-external-bold")!.pressed).toBe("false");
  expect(app.accessibility("id:rt-external-undo")!.disabled).toBe(true);

  // Select the heading range: toolbar state follows the external selection.
  await press("rt-ext-selecthead");
  expect(sel()).toBe("sel:1-9");
  await press("rt-external-bold");
  expect(md()).toBe("md:# **External**\\n\\nOpen **boldword** and tail.\\n");
  expect(state()).toBe("state:bold,h1;u1;r0");
  expect(app.accessibility("id:rt-external-bold")!.pressed).toBe("true");

  await press("rt-external-italic");
  expect(md()).toBe("md:# ***External***\\n\\nOpen **boldword** and tail.\\n");
  expect(state()).toBe("state:bold,italic,h1;u2;r0");
  await press("rt-external-underline");
  expect(state()).toBe("state:bold,italic,underline,h1;u3;r0");

  // Undo/redo through the toolbar.
  await press("rt-external-undo");
  expect(state()).toBe("state:bold,italic,h1;u2;r1");
  expect(app.accessibility("id:rt-external-redo")!.disabled).toBe(false);
  await press("rt-external-redo");
  expect(state()).toBe("state:bold,italic,underline,h1;u3;r0");
  expect(app.accessibility("id:rt-external-redo")!.disabled).toBe(true);

  await press("rt-external-strike");
  expect(md()).toBe("md:# ~~***External***~~\\n\\nOpen **boldword** and tail.\\n");
  expect(state()).toBe("state:bold,italic,underline,strike,h1;u4;r0");
  await press("rt-external-code");
  expect(state()).toBe("state:code,h1;u5;r0");
  await press("rt-external-code");
  expect(state()).toBe("state:h1;u6;r0");

  // Select the body paragraph and walk every block command on and off.
  await press("rt-ext-selectbody");
  expect(sel()).toBe("sel:11-35");
  await press("rt-external-heading2");
  expect(md()).toContain("## Open **boldword** and tail.");
  expect(state()).toBe("state:h2;u7;r0");
  await press("rt-external-heading2");
  await press("rt-external-bulletList");
  expect(md()).toContain("- Open **boldword** and tail.");
  expect(state()).toBe("state:bulletList;u7;r0");
  await press("rt-external-bulletList");
  await press("rt-external-orderedList");
  expect(md()).toContain("1. Open **boldword** and tail.");
  expect(state()).toBe("state:orderedList;u7;r0");
  await press("rt-external-orderedList");
  await press("rt-external-blockquote");
  expect(md()).toContain("> Open **boldword** and tail.");
  expect(state()).toBe("state:blockquote;u7;r0");
  await press("rt-external-blockquote");
  await press("rt-external-codeBlock");
  expect(md()).toContain("```\\nOpen boldword and tail.\\n```");
  expect(state()).toBe("state:codeBlock;u8;r0");
  await press("rt-external-codeBlock");

  // External session mutations flow back into the view and toolbar.
  await press("rt-ext-replace");
  expect(md()).toBe("md:## Replaced title\\n\\nFresh **body** text.\\n");
  expect(state()).toBe("state:h2;u8;r0");
  expect(sel()).toBe("sel:1-1");
  const before = rev();
  expect(before).toBeGreaterThan(0);
  expect(app.accessibility("id:rt-external-heading2")!.pressed).toBe("true");
  expect(textbox(app, "rt-external-editor").value).toBe("Replaced title\nFresh body text.");

  await press("rt-ext-typed");
  expect(md()).toContain("INSERTED");
  expect(rev()).toBeGreaterThan(before);
  expect(String(textbox(app, "rt-external-editor").value)).toContain("INSERTED");

  await press("rt-ext-selectall");
  expect(sel()).toBe("sel:all");
  expect(state()).toBe("state:none;u8;r0");
});

test("ToneRichTextEditor shows invalid focus rings and follows dark theme tokens", async () => {
  const app = await boot();

  // Focusing an invalid editor keeps the danger edge and adds the danger ring.
  await app.press("text:Draft");
  await sleep();
  let invalid = app.viewStyle("id:rt-invalid-frame")!;
  expect(invalid.borderColors![0]).toBe("#ce2d32ff");
  expect(invalid.boxShadow!.length).toBe(2);
  expect(invalid.boxShadow![1]!.spread).toBe(3);
  expect(invalid.boxShadow![1]!.color).toBe("#ce2d322e");

  // Switch to dark: frame, toolbar, typography, marks, status and states flip.
  await app.press("id:rt-scheme");
  await app.waitUntil(() => app.viewStyle("id:rt-basic-frame")!.backgroundColor === "#121213ff", { timeout: 2000 });

  let frame = app.viewStyle("id:rt-basic-frame")!;
  expect(frame.backgroundColor).toBe("#121213ff");
  expect(frame.borderColors![0]).toBe("#6d6d73ff");
  expect(frame.boxShadow![0]!.inset).toBe(true);
  const bar = app.viewStyle("id:rt-basic-toolbar")!;
  expect(bar.backgroundColor).toBe("#121213ff");
  expect(bar.borderColors?.[2]).toBe("#262629ff");

  expect(spanOf(app, "id:rt-basic-editor >> text:Notes").color).toBe("#fafafaff");
  expect(spanOf(app, "id:rt-basic-editor >> text:quoted").color).toBe("#b4b4baff");
  expect(spanOf(app, "id:rt-html-editor >> text:link").color).toBe("#70b8ffff");
  expect(spanOf(app, "id:rt-html-editor >> text:code").color).toBe("#fafafaff");
  expect(app.spanStyle("text:Markdown supported")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("text:Add a title")!.color).toBe("#ff9592ff");
  expect(app.spanStyle("text:Write your note…")!.color).toBe("#94949bff");

  invalid = app.viewStyle("id:rt-invalid-frame")!;
  expect(invalid.borderColors![0]).toBe("#cb3c41ff");
  const disabled = app.viewStyle("id:rt-disabled-frame")!;
  expect(disabled.backgroundColor).toBe("#ffffff0b");
  expect(disabled.borderColors![0]).toBe("#262629ff");
  expect(disabled.opacity).toBe(0.5);

  // Focus ring in dark uses the inverted accent ink.
  await app.press("text:Start bold and italic text.");
  await sleep();
  frame = app.viewStyle("id:rt-basic-frame")!;
  expect(frame.borderColors![0]).toBe("#fafafaff");
  expect(frame.boxShadow!.length).toBe(2);
  expect(frame.boxShadow![1]!.color).toBe("#fafafa38");
});
