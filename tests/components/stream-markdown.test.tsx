import { expect, open, test } from "nsh/test";
import {
  STREAM_MARKDOWN_BLOCKQUOTE_PAD,
  STREAM_MARKDOWN_BLOCKQUOTE_RULE,
  STREAM_MARKDOWN_BLOCK_MARGIN,
  STREAM_MARKDOWN_CARET_HEIGHT,
  STREAM_MARKDOWN_CARET_MARGIN,
  STREAM_MARKDOWN_CARET_VERTICAL,
  STREAM_MARKDOWN_CARET_WIDTH,
  STREAM_MARKDOWN_CITATION_BORDER,
  STREAM_MARKDOWN_CITATION_HEIGHT,
  STREAM_MARKDOWN_CITATION_NODE,
  STREAM_MARKDOWN_CITATION_PAD_X,
  STREAM_MARKDOWN_CITATION_PATTERN,
  STREAM_MARKDOWN_DEFAULT_CODE_MAX_HEIGHT,
  STREAM_MARKDOWN_DEFAULT_DENSITY,
  STREAM_MARKDOWN_DEFAULT_MODE,
  STREAM_MARKDOWN_DEFAULT_SIZE,
  STREAM_MARKDOWN_DEFAULT_TABLE_MAX_HEIGHT,
  STREAM_MARKDOWN_INLINE_CODE_SCALE,
  STREAM_MARKDOWN_RULE_MARGIN,
  STREAM_MARKDOWN_TABLE_CELL_PAD_X,
  STREAM_MARKDOWN_TABLE_CELL_PAD_Y,
  buildStreamCitationMap,
  resolveStreamMarkdownCaret,
  resolveStreamMarkdownCodeMaxHeight,
  resolveStreamMarkdownContent,
  resolveStreamMarkdownControls,
  resolveStreamMarkdownDensity,
  resolveStreamMarkdownCopy,
  resolveStreamMarkdownMode,
  resolveStreamMarkdownSize,
  resolveStreamMarkdownStreaming,
  resolveStreamMarkdownTableMaxHeight,
  resolveStreamMarkdownCodeLanguage,
  streamCitationAriaLabel,
  streamCitationExtensions,
  streamCitationSource,
  streamMarkdownLook,
  type ToneStreamCitation,
} from "nsh-tone";

const near = (a: number, b: number, eps = 0.02) => Math.abs(a - b) < eps;
const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

const CITE_A: ToneStreamCitation = {
  id: "a",
  index: 1,
  title: "First source",
  domain: "example.com",
  excerpt: "Alpha",
};
const CITE_B: ToneStreamCitation = {
  id: "b",
  index: 2,
  title: "Second source",
  domain: "example.org",
  url: "https://example.org/b",
  excerpt: "Beta",
};

test("stream markdown foundation: constants, copy, resolution helpers, citations and look styles", () => {
  // Constants.
  expect(STREAM_MARKDOWN_DEFAULT_SIZE).toBe("sm");
  expect(STREAM_MARKDOWN_DEFAULT_DENSITY).toBe("default");
  expect(STREAM_MARKDOWN_DEFAULT_MODE).toBe("streaming");
  expect(STREAM_MARKDOWN_DEFAULT_CODE_MAX_HEIGHT).toBe(360);
  expect(STREAM_MARKDOWN_DEFAULT_TABLE_MAX_HEIGHT).toBe(280);
  expect(STREAM_MARKDOWN_CITATION_PATTERN).toBe("\\[\\^?(\\d+)\\]");
  expect(STREAM_MARKDOWN_CITATION_NODE).toBe("citation");
  expect(STREAM_MARKDOWN_INLINE_CODE_SCALE).toBe(0.86);
  expect(STREAM_MARKDOWN_BLOCK_MARGIN).toBe(12);
  expect(STREAM_MARKDOWN_RULE_MARGIN).toBe(16);
  expect(STREAM_MARKDOWN_BLOCKQUOTE_PAD).toBe(14);
  expect(STREAM_MARKDOWN_BLOCKQUOTE_RULE).toBe(2);
  expect(STREAM_MARKDOWN_TABLE_CELL_PAD_X).toBe(12);
  expect(STREAM_MARKDOWN_TABLE_CELL_PAD_Y).toBe(8);
  expect(STREAM_MARKDOWN_CITATION_HEIGHT).toBe(20);
  expect(STREAM_MARKDOWN_CITATION_PAD_X).toBe(6);
  expect(STREAM_MARKDOWN_CITATION_BORDER).toBe(1);
  expect(STREAM_MARKDOWN_CARET_WIDTH).toBe(0.5);
  expect(STREAM_MARKDOWN_CARET_HEIGHT).toBe(1.05);
  expect(STREAM_MARKDOWN_CARET_VERTICAL).toBe(-0.15);
  expect(STREAM_MARKDOWN_CARET_MARGIN).toBe(4);

  // Copy zh/en.
  expect(resolveStreamMarkdownCopy("en")).toEqual({ codeCopyLabel: "Copy code", citationSource: "Source" });
  expect(resolveStreamMarkdownCopy(undefined)).toEqual({
    codeCopyLabel: "Copy code",
    citationSource: "Source",
  });
  expect(resolveStreamMarkdownCopy("zh")).toEqual({ codeCopyLabel: "复制代码", citationSource: "来源" });
  expect(resolveStreamMarkdownCopy("zh-CN").citationSource).toBe("来源");

  // Size/mode/content.
  expect(resolveStreamMarkdownSize()).toBe("sm");
  expect(resolveStreamMarkdownSize("base")).toBe("base");
  expect(resolveStreamMarkdownSize("lg")).toBe("sm");
  expect(resolveStreamMarkdownDensity()).toBe("default");
  expect(resolveStreamMarkdownDensity("compact")).toBe("compact");
  expect(resolveStreamMarkdownDensity("spacious")).toBe("spacious");
  expect(resolveStreamMarkdownDensity("comfortable")).toBe("default");
  expect(resolveStreamMarkdownDensity("other")).toBe("default");
  expect(resolveStreamMarkdownMode()).toBe("streaming");
  expect(resolveStreamMarkdownMode("static")).toBe("static");
  expect(resolveStreamMarkdownMode("other")).toBe("streaming");
  expect(resolveStreamMarkdownContent("kids", "alt")).toBe("kids");
  expect(resolveStreamMarkdownContent(undefined, "alt")).toBe("alt");
  expect(resolveStreamMarkdownContent()).toBe("");

  // Streaming repair: on by default in streaming mode, never in static mode.
  expect(resolveStreamMarkdownStreaming()).toBe(true);
  expect(resolveStreamMarkdownStreaming("streaming", true)).toBe(true);
  expect(resolveStreamMarkdownStreaming("streaming", false)).toBe(false);
  expect(resolveStreamMarkdownStreaming("static")).toBe(false);
  expect(resolveStreamMarkdownStreaming("static", true)).toBe(false);

  // Controls default on.
  expect(resolveStreamMarkdownControls()).toBe(true);
  expect(resolveStreamMarkdownControls(undefined)).toBe(true);
  expect(resolveStreamMarkdownControls(false)).toBe(false);

  // Caret: only while animating; true → block.
  expect(resolveStreamMarkdownCaret()).toBeNull();
  expect(resolveStreamMarkdownCaret("block", false)).toBeNull();
  expect(resolveStreamMarkdownCaret(false, true)).toBeNull();
  expect(resolveStreamMarkdownCaret("block", true)).toBe("block");
  expect(resolveStreamMarkdownCaret(true, true)).toBe("block");
  expect(resolveStreamMarkdownCaret("circle", true)).toBe("circle");

  // Max heights: positive finite or defaults.
  expect(resolveStreamMarkdownCodeMaxHeight()).toBe(360);
  expect(resolveStreamMarkdownCodeMaxHeight(120)).toBe(120);
  expect(resolveStreamMarkdownCodeMaxHeight(0)).toBe(360);
  expect(resolveStreamMarkdownCodeMaxHeight(-4)).toBe(360);
  expect(resolveStreamMarkdownCodeMaxHeight(Number.NaN)).toBe(360);
  expect(resolveStreamMarkdownTableMaxHeight()).toBe(280);
  expect(resolveStreamMarkdownTableMaxHeight(150)).toBe(150);
  expect(resolveStreamMarkdownTableMaxHeight(0)).toBe(280);

  // Code language normalization.
  expect(resolveStreamMarkdownCodeLanguage("bash")).toBe("bash");
  expect(resolveStreamMarkdownCodeLanguage("BASH")).toBe("bash");
  expect(resolveStreamMarkdownCodeLanguage("shell")).toBe("bash");
  expect(resolveStreamMarkdownCodeLanguage("ts")).toBe("ts");
  expect(resolveStreamMarkdownCodeLanguage("typescript")).toBe("ts");
  expect(resolveStreamMarkdownCodeLanguage("yml")).toBe("yaml");
  expect(resolveStreamMarkdownCodeLanguage("rust")).toBe("rust");
  expect(resolveStreamMarkdownCodeLanguage("unknown-lang")).toBe("text");
  expect(resolveStreamMarkdownCodeLanguage(undefined)).toBe("text");

  // Citations: map, lookup, extension, aria.
  const map = buildStreamCitationMap([CITE_A, CITE_B]);
  expect(map.size).toBe(2);
  expect(streamCitationSource(map, 1)).toBe(CITE_A);
  expect(streamCitationSource(map, 2)).toBe(CITE_B);
  expect(streamCitationSource(map, 9)).toBeUndefined();
  const override = buildStreamCitationMap([CITE_A, { ...CITE_A, title: "Later" }]);
  expect(streamCitationSource(override, 1)!.title).toBe("Later");
  expect(buildStreamCitationMap().size).toBe(0);
  expect(streamCitationExtensions()).toBeUndefined();
  expect(streamCitationExtensions([])).toBeUndefined();
  expect(streamCitationExtensions([CITE_A])).toEqual([
    { name: "citation", pattern: "\\[\\^?(\\d+)\\]" },
  ]);
  const enCopy = resolveStreamMarkdownCopy("en");
  const zhCopy = resolveStreamMarkdownCopy("zh");
  expect(streamCitationAriaLabel(enCopy, CITE_A)).toBe("Source 1: First source");
  expect(streamCitationAriaLabel(zhCopy, CITE_B)).toBe("来源 2: Second source");

  // Look: sm default (14pt / 1.75 leading) and base (15pt).
  const smLook = streamMarkdownLook({ size: () => "sm", locale: () => "en" });
  const sm = rec(smLook.styles);
  expect(smLook.bodySize()).toBe(14);
  expect(smLook.copy().codeCopyLabel).toBe("Copy code");
  expect(sm.root!.fontSize).toBe(14);
  expect(sm.root!.lineHeight).toBe(24.5);
  expect(sm.root!.color).toBe("#09090bff");
  expect(sm.heading3!.fontSize).toBe(17);
  expect(sm.heading3!.fontWeight).toBe(600);
  expect(near(sm.heading3!.letterSpacing as number, -0.31)).toBe(true);
  expect(sm.paragraph!.marginBottom).toBe(12);
  expect(sm.strong!.fontWeight).toBe(600);
  expect(sm.emphasis!.fontStyle).toBe("italic");
  expect(sm.link!.fontWeight).toBe(500);
  expect(sm.link!.textDecorationLine).toBe("underline");
  expect(sm.link!.textUnderlineOffset).toBe(3);
  expect(sm.code!.fontSize).toBeCloseTo(12.04, 2);
  expect(sm.code!.borderWidth).toBe(1);
  expect(sm.code!.borderColor).toBe("#e8e8ebff");
  expect(sm.code!.backgroundColor).toBe("#fafafaff");
  expect(sm.code!.borderRadius).toBe(6);
  expect(sm.code!.paddingHorizontal).toBe(6);
  expect(sm.code!.paddingVertical).toBe(2);
  expect(sm.blockquote!.marginTop).toBe(12);
  expect(sm.blockquote!.marginBottom).toBe(12);
  expect(sm.blockquote!.paddingLeft).toBe(14);
  expect(sm.blockquote!.borderLeftWidth).toBe(2);
  expect(sm.blockquote!.color).toBe("#323236ff");
  expect(sm.rule!.marginTop).toBe(16);
  expect(sm.rule!.marginBottom).toBe(16);
  expect(sm.rule!.borderTopWidth).toBe(1);
  expect(sm.table!.marginTop).toBe(12);
  expect(sm.table!.marginBottom).toBe(12);
  expect(sm.tableGrid!.borderWidth).toBe(1);
  expect(sm.tableGrid!.borderColor).toBe("#e8e8ebff");
  expect(sm.tableGrid!.borderRadius).toBe(16);
  expect(sm.tableHead!.backgroundColor).toBe("#fafafaff");
  expect(sm.tableCell!.paddingHorizontal).toBe(12);
  expect(sm.tableCell!.paddingVertical).toBe(8);
  expect(sm.tableCell!.fontSize).toBe(14);
  expect(sm.tableHeaderCell!.fontSize).toBe(13);
  expect(sm.tableHeaderCell!.fontWeight).toBe(600);
  expect(rec(sm.tableHeaderCell).color).toBe("#323236ff");

  const baseLook = streamMarkdownLook({ size: () => "base", locale: () => "en" });
  expect(baseLook.bodySize()).toBe(15);
  const baseRoot = baseLook.styles.root as Record<string, unknown>;
  expect(baseRoot.fontSize).toBe(15);
  expect(baseRoot.lineHeight).toBe(26.25);
  const baseCode = baseLook.styles.code as Record<string, unknown>;
  expect(baseCode.fontSize).toBeCloseTo(12.9, 2);

  // Density tiers: compact tightens leading, rhythm, heading scale and reading measure.
  const compactLook = streamMarkdownLook({
    size: () => "base",
    density: () => "compact",
    locale: () => "en",
  });
  const compact = rec(compactLook.styles);
  expect(compactLook.rootStyle.maxWidth).toBeCloseTo(594, 1);
  expect(compact.root!.fontSize).toBe(15);
  expect(compact.root!.lineHeight).toBeCloseTo(21.3, 2);
  expect(compact.heading3!.fontSize).toBe(15);
  expect(compact.paragraph!.marginBottom).toBe(6);
  expect(compact.blockquote!.marginTop).toBe(6);
  expect(compact.blockquote!.paddingLeft).toBe(10);
  expect(compact.rule!.marginTop).toBe(8);
  expect(compact.tableCell!.paddingHorizontal).toBe(8);
  expect(compact.tableCell!.paddingVertical).toBe(4);
  expect(compact.codeBlockCode!.lineHeight).toBeCloseTo(18.85, 1);
  expect(compactLook.blockMargin()).toBe(6);

  const spaciousLook = streamMarkdownLook({ density: () => "spacious", locale: () => "en" });
  const spacious = rec(spaciousLook.styles);
  expect(spaciousLook.rootStyle.maxWidth).toBeCloseTo(677.6, 1);
  expect(spacious.root!.lineHeight).toBeCloseTo(26.6, 2);
  expect(spacious.paragraph!.marginBottom).toBe(15);
  expect(spacious.blockquote!.marginTop).toBe(15);
  expect(spacious.blockquote!.paddingLeft).toBe(18);
  expect(spacious.tableCell!.paddingHorizontal).toBe(15);
  expect(spacious.tableCell!.paddingVertical).toBe(10);
  expect(spacious.codeBlockCode!.lineHeight).toBeCloseTo(23.4, 1);
  expect(spaciousLook.blockMargin()).toBe(15);

  const zhLook = streamMarkdownLook({ locale: () => "zh" });
  expect(zhLook.zh()).toBe(true);
  expect(zhLook.copy()).toEqual({ codeCopyLabel: "复制代码", citationSource: "来源" });
  const zhRoot = zhLook.styles.root as Record<string, unknown>;
  expect(zhRoot.lineHeight).toBeCloseTo(25.48, 2);
  expect(near(zhRoot.letterSpacing as number, 0.17)).toBe(true);

  // Citation chip styles.
  const chip = smLook.citationChipStyle();
  expect(chip.height).toBe(20);
  expect(chip.paddingHorizontal).toBe(6);
  expect(chip.borderWidth).toBe(1);
  expect(chip.borderColor).toBe("#e8e8ebff");
  expect(chip.backgroundColor).toBe("#fafafaff");
  expect(chip.borderRadius).toBe(6);
  expect(chip.verticalAlign).toBe("middle");
  expect(smLook.citationHoverStyle().borderColor).toBeTruthy();
  const chipText = smLook.citationTextStyle();
  expect(chipText.fontSize).toBe(13);
  expect(chipText.fontWeight).toBe(600);
  expect(chipText.color).toBe("#323236ff");

  // Caret styles: block 7×14.7, circle 14.7×14.7.
  const block = smLook.caretStyle("block");
  expect(block.width).toBe(7);
  expect(near(block.height as number, 14.7)).toBe(true);
  expect(block.borderRadius).toBe(1.5);
  expect(block.backgroundColor).toBe("#09090bff");
  expect(block.marginStart).toBe(4);
  expect(near(block.verticalAlign as number, -2.1)).toBe(true);
  const circle = smLook.caretStyle("circle");
  expect(circle.width).toBe(14.7);
  expect(circle.borderRadius).toBe(9999);
});

test("ToneStreamMarkdown renders prose, code blocks, tables, citations and streaming states", async () => {
  const app = await open("./entries/stream-markdown.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:sm-main", { timeout: 10000 });
  await app.wait(200);

  // Layout: two 460pt columns; the main document includes heading, list, quote, table, code block, rule.
  expect(app.layout("id:sm-main")!.width).toBe(460);
  expect(app.layout("id:sm-base")!.width).toBe(460);
  expect(app.layout("id:sm-main")!.height).toBeGreaterThan(600);
  expect(app.layout("id:sm-main")!.height).toBeLessThan(800);

  // Compact density renders tighter leading and rhythm at the same 15pt base.
  expect(app.layout("id:sm-compact")!.width).toBe(460);
  const compactPara = app.spanStyle("id:sm-compact >> text:Sync verified")!;
  expect(compactPara.fontSize).toBe(15);
  expect(compactPara.lineHeight).toBeCloseTo(21.3, 1);

  // Typography: h3 17/600, strong 600, emphasis italic, link 500 underlined, inline code 12.04, body 14/24.5.
  const heading = app.spanStyle("id:sm-main >> text:Sync summary")!;
  expect(heading.fontSize).toBe(17);
  expect(heading.fontWeight).toBe(600);
  expect(heading.color).toBe("#09090bff");
  expect(heading.lineHeight).toBeCloseTo(23.46, 1);
  const strong = app.spanStyle("id:sm-main >> text:verified")!;
  expect(strong.fontWeight).toBe(600);
  expect(strong.fontSize).toBe(14);
  const em = app.spanStyle("id:sm-main >> text:all")!;
  expect(em.italic).toBe(true);
  expect(em.fontSize).toBe(14);
  const link = app.spanStyle("id:sm-main >> text:the runbook")!;
  expect(link.fontWeight).toBe(500);
  expect(link.underline).toBe(true);
  expect(link.color).toBe("#09090bff");
  const inlineCode = app.spanStyle("id:sm-main >> text:sync-policy.ts")!;
  expect(inlineCode.fontSize).toBeCloseTo(12.04, 2);
  expect(inlineCode.color).toBe("#09090bff");
  const quote = app.spanStyle("id:sm-main >> text:Snapshots settle in 15 seconds.")!;
  expect(quote.fontSize).toBe(14);
  expect(quote.lineHeight).toBeCloseTo(24.5, 1);
  expect(quote.color).toBe("#323236ff");
  const th = app.spanStyle("id:sm-main >> text:Region")!;
  expect(th.fontSize).toBe(13);
  expect(th.fontWeight).toBe(600);
  expect(th.color).toBe("#323236ff");
  const td = app.spanStyle("id:sm-main >> text:us-east")!;
  expect(td.fontSize).toBe(14);
  expect(td.lineHeight).toBeCloseTo(23.1, 1);
  expect(td.color).toBe("#09090bff");
  const codeLine = app.spanStyle("id:sm-main >> text:tonenote sync verify --workspace handbook-v3")!;
  expect(codeLine.fontSize).toBe(13);
  expect(codeLine.lineHeight).toBeCloseTo(22, 1);
  expect(codeLine.color).toBe("#09090bff");
  const para = app.spanStyle("id:sm-main >> text:Done.")!;
  expect(para.fontSize).toBe(14);
  expect(para.lineHeight).toBeCloseTo(24.5, 1);
  expect(para.color).toBe("#09090bff");

  // Size=base 15pt/26.25 via the content alias; code block tokens and controls render.
  const basePara = app.spanStyle("id:sm-base >> text:Sync verified")!;
  expect(basePara.fontSize).toBe(15);
  expect(basePara.lineHeight).toBeCloseTo(26.25, 1);
  const mainTexts = app.texts("id:sm-main").join(" ");
  expect(mainTexts).toContain("Verified 46 workspaces");
  expect(mainTexts).toContain("tonenote sync verify --workspace handbook-v3");
  const baseTexts = app.texts("id:sm-base").join(" ");
  expect(baseTexts).toContain("Copy");
  expect(baseTexts).toContain("Wrap");
  expect(baseTexts).toContain("BASH");

  // Chinese: body 14pt with 1.82 leading, 0.012em tracking; code controls localized.
  const zhTexts = app.texts("id:sm-zh").join(" ");
  expect(zhTexts).toContain("同步巡检简报");
  expect(zhTexts).toContain("复制");
  expect(zhTexts).toContain("换行");
  const zhBody = app.spanStyle("id:sm-zh >> text:文档同步服务已切换至")!;
  expect(zhBody.fontSize).toBe(14);
  expect(zhBody.lineHeight).toBeCloseTo(25.48, 1);
  expect(zhBody.letterSpacing).toBeCloseTo(0.17, 2);

  // Citations: inline markers become 20pt chips (role button), missing source stays literal, code is untouched.
  const citeTexts = app.texts("id:sm-cite").join(" ");
  expect(citeTexts).toContain("missing [9] stays literal");
  expect(citeTexts).toContain("code [1] is untouched");
  expect(citeTexts).toContain("[1]");
  expect(citeTexts).toContain("[2]");
  expect(app.layout("id:sm-cite-citation-1")!.height).toBe(20);
  expect(app.accessibility("id:sm-cite-citation-1")!.role).toBe("button");
  expect(app.accessibility("id:sm-cite-citation-1")!.label).toBe("Source 1: ToneNote sync changelog");
  expect(app.accessibility("id:sm-cite-citation-2")!.label).toBe("Source 2: Latency report");
  await app.press("id:sm-cite-citation-1");
  await app.waitUntil(() => app.texts("id:sm-cite-log")[0] === "c1", { timeout: 3000 });
  await app.press("id:sm-cite-citation-2");
  await app.waitUntil(() => app.texts("id:sm-cite-log")[0] === "c1 | c2", { timeout: 3000 });

  // Streaming: incomplete "**Stre" renders as repaired "Stre" with a block caret.
  expect(app.texts("id:sm-stream").join(" ")).toBe("Stre");
  expect(app.shows("id:sm-stream-caret")).toBe(true);
  const blockCaret = app.layout("id:sm-stream-caret")!;
  expect(blockCaret.width).toBe(7);
  expect(Math.round(blockCaret.height)).toBe(15);
  // Grow: incomplete inline code tail keeps streaming; circle caret swaps shape.
  await app.press("id:sm-grow");
  await app.waitUntil(() => app.texts("id:sm-stream").join(" ").includes("Streaming reply with co"), {
    timeout: 3000,
  });
  await app.press("id:sm-circle");
  await app.waitUntil(() => {
    const c = app.layout("id:sm-stream-caret");
    return !!c && Math.round(c.width) === 15;
  }, { timeout: 3000 });
  // Finish: full markdown (paragraph + list) renders and the caret disappears.
  await app.press("id:sm-finish");
  await app.waitUntil(
    () =>
      app.texts("id:sm-stream").join(" ").includes("Streaming reply with code and a list:") &&
      !app.shows("id:sm-stream-caret"),
    { timeout: 3000 }
  );
  const finished = app.texts("id:sm-stream").join(" ");
  expect(finished).toContain("one");
  expect(finished).toContain("two");
  // Reset restores the truncated streaming start with a block caret.
  await app.press("id:sm-reset");
  await app.waitUntil(
    () => app.texts("id:sm-stream").join(" ") === "Stre" && app.shows("id:sm-stream-caret"),
    { timeout: 3000 }
  );
  expect(app.layout("id:sm-stream-caret")!.width).toBe(7);

  // Code block max height caps the scroll body; lineNumbers shows 1..12 and controls=false hides actions.
  const longHeight = app.layout("id:sm-long")!.height;
  const linesHeight = app.layout("id:sm-lines")!.height;
  expect(longHeight).toBeLessThan(280);
  expect(linesHeight).toBeGreaterThan(330);
  expect(linesHeight).toBeGreaterThan(longHeight + 100);
  const longTexts = app.texts("id:sm-long").join(" ");
  const linesTexts = app.texts("id:sm-lines").join(" ");
  expect(longTexts).toContain("Wrap");
  expect(longTexts).toContain("Copy");
  expect(linesTexts).not.toContain("Wrap");
  expect(linesTexts).not.toContain("Copy");
  expect(linesTexts).toContain("1const a = 1;");
  expect(linesTexts).toContain("12const l = 12;");
  expect(longTexts).not.toContain("1const a = 1;");
});

test("ToneStreamMarkdown dark scheme tokens", async () => {
  const app = await open("./entries/stream-markdown.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 2600,
    platform: "linux",
  });
  await app.waitFor("id:sm-main", { timeout: 10000 });
  await app.wait(200);
  expect(app.spanStyle("id:sm-main >> text:verified")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:sm-main >> text:Snapshots settle in 15 seconds.")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:sm-main >> text:Region")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:sm-main >> text:us-east")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:sm-main >> text:sync-policy.ts")!.color).toBe("#fafafaff");
  expect(app.accessibility("id:sm-cite-citation-1")!.role).toBe("button");
  expect(app.accessibility("id:sm-cite-citation-1")!.label).toBe("Source 1: ToneNote sync changelog");
  expect(app.viewStyle("id:sm-cite-citation-1")!.borderColors?.[0]).toBe("#262629ff");
});
