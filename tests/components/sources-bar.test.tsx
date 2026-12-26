import { expect, open, test } from "nsh/test";
import {
  SOURCES_BAR_ARROW_HOVER_SHIFT,
  SOURCES_BAR_ARROW_SIZE,
  SOURCES_BAR_BODY_PAD,
  SOURCES_BAR_CARD_BASIS,
  SOURCES_BAR_CARD_GAP,
  SOURCES_BAR_CARD_PAD,
  SOURCES_BAR_CHEVRON_SIZE,
  SOURCES_BAR_DOMAIN_GAP,
  SOURCES_BAR_DOMAIN_PAD_X,
  SOURCES_BAR_DOMAIN_PAD_Y,
  SOURCES_BAR_EXCERPT_LINE_RATIO,
  SOURCES_BAR_EXCERPT_MAX_LINES,
  SOURCES_BAR_GRID_GAP,
  SOURCES_BAR_HEADER_GAP,
  SOURCES_BAR_HEADER_PAD_X,
  SOURCES_BAR_HEADER_PAD_Y,
  SOURCES_BAR_ICON_SIZE,
  SOURCES_BAR_LEFT_GAP,
  SOURCES_BAR_MAX_DOMAIN_CHIPS,
  SOURCES_BAR_TOUCH_MIN_HEIGHT,
  formatSourcesBarSourceTitle,
  resolveSourcesBarCopy,
  resolveSourcesBarTitle,
  sourcesBarDomains,
  sourcesBarHasSources,
  sourcesBarLook,
  toneColor,
} from "nsh-tone";
import type { ToneCitationSource } from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): { x: number; y: number; w: number; h: number } => {
  const r = l as { x: number; y: number; width: number; height: number };
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};
const sp = (app: any, id: string) => {
  const s = app.spanStyle(`id:${id} >> text:${app.texts(`id:${id}`)[0]}`);
  return s ? [s.color, s.fontSize, s.fontWeight, s.lineHeight] : null;
};

const SOURCES: ToneCitationSource[] = [
  {
    id: "1",
    index: 1,
    title: "Doc Sync Spec v3.4",
    domain: "tonenote.app",
    url: "https://tonenote.app/docs/sync",
    excerpt: "List endpoints return opaque keyset cursors sorted by updated_at desc, capped at 100 rows.",
    confidence: 0.95,
    publishedAt: "2026-11-02",
  },
  {
    id: "2",
    index: 2,
    title: "Offline Editing Guide",
    domain: "handbook.tonenote.app",
    excerpt: "Waits 90 seconds for silent reconnect during brief drops to keep writing calm.",
    confidence: 0.92,
  },
  {
    id: "3",
    index: 3,
    title: "Cursor Pagination Notes",
    domain: "api.tonenote.app",
    excerpt: "Keyset pagination keeps ordering stable while rows are inserted or deleted.",
    confidence: 0.88,
  },
  {
    id: "4",
    index: 4,
    title: "Sync Conflict Policy",
    domain: "architecture.tonenote.app",
    excerpt: "Vector clocks resolve concurrent edits when two devices reconnect at once.",
  },
];

test("sources bar foundation: constants, copy, title, domains and look styles", () => {
  // Constants.
  expect(SOURCES_BAR_MAX_DOMAIN_CHIPS).toBe(3);
  expect(SOURCES_BAR_HEADER_PAD_X).toBe(14);
  expect(SOURCES_BAR_HEADER_PAD_Y).toBe(8);
  expect(SOURCES_BAR_HEADER_GAP).toBe(12);
  expect(SOURCES_BAR_LEFT_GAP).toBe(8);
  expect(SOURCES_BAR_DOMAIN_GAP).toBe(4);
  expect(SOURCES_BAR_DOMAIN_PAD_X).toBe(6);
  expect(SOURCES_BAR_DOMAIN_PAD_Y).toBe(2);
  expect(SOURCES_BAR_TOUCH_MIN_HEIGHT).toBe(44);
  expect(SOURCES_BAR_ICON_SIZE).toBe(13);
  expect(SOURCES_BAR_CHEVRON_SIZE).toBe(13);
  expect(SOURCES_BAR_ARROW_SIZE).toBe(12);
  expect(SOURCES_BAR_BODY_PAD).toBe(12);
  expect(SOURCES_BAR_GRID_GAP).toBe(8);
  expect(SOURCES_BAR_CARD_PAD).toBe(10);
  expect(SOURCES_BAR_CARD_GAP).toBe(4);
  expect(SOURCES_BAR_CARD_BASIS).toBe(200);
  expect(SOURCES_BAR_EXCERPT_MAX_LINES).toBe(2);
  expect(SOURCES_BAR_EXCERPT_LINE_RATIO).toBe(1.625);
  expect(SOURCES_BAR_ARROW_HOVER_SHIFT).toBe(2);

  // Copy and title.
  expect(resolveSourcesBarCopy()).toEqual({ sources: "Sources" });
  expect(resolveSourcesBarCopy("en")).toEqual({ sources: "Sources" });
  expect(resolveSourcesBarCopy("zh")).toEqual({ sources: "来源" });
  expect(resolveSourcesBarCopy("zh-CN")).toEqual({ sources: "来源" });
  expect(resolveSourcesBarCopy("zh-Hans")).toEqual({ sources: "来源" });
  expect(resolveSourcesBarTitle(4)).toBe("Sources (4)");
  expect(resolveSourcesBarTitle(0, "en")).toBe("Sources (0)");
  expect(resolveSourcesBarTitle(2, "zh-CN")).toBe("来源 (2)");

  // Source title and domain chips.
  expect(formatSourcesBarSourceTitle({ index: 1, title: "Doc Sync Spec v3.4" })).toBe("[1] Doc Sync Spec v3.4");
  expect(formatSourcesBarSourceTitle({ index: 12, title: "Notes" })).toBe("[12] Notes");
  expect(formatSourcesBarSourceTitle({ index: 0, title: "Intro" })).toBe("[0] Intro");
  expect(sourcesBarDomains(SOURCES)).toEqual([
    "tonenote.app",
    "handbook.tonenote.app",
    "api.tonenote.app",
  ]);
  expect(sourcesBarDomains(SOURCES.slice(0, 1))).toEqual(["tonenote.app"]);
  expect(sourcesBarDomains([])).toEqual([]);
  expect(sourcesBarHasSources([])).toBe(false);
  expect(sourcesBarHasSources(SOURCES.slice(0, 1))).toBe(true);

  // Look styles (light tokens).
  const look = sourcesBarLook({ style: { marginTop: 2 } });
  const root = rec(look.rootStyle);
  expect(root.borderRadius).toBe(22);
  expect(root.borderWidth).toBe(1);
  expect(root.borderColor).toBe("#e8e8ebff");
  expect(root.backgroundColor).toBe("#ffffffff");
  expect(root.marginTop).toBe(2);
  const header = rec(look.headerButtonStyle);
  expect(header.flexDirection).toBe("row");
  expect(header.alignItems).toBe("center");
  expect(header.justifyContent).toBe("space-between");
  expect(header.gap).toBe(12);
  expect(header.paddingHorizontal).toBe(14);
  expect(header.paddingVertical).toBe(8);
  expect(header.backgroundColor).toBe(toneColor("transparent"));
  expect(String(rec(look.headerButtonFocusVisibleStyle).boxShadow)).toContain("0 0");
  const left = rec(look.headerLeftStyle);
  expect(left.flexDirection).toBe("row");
  expect(left.alignItems).toBe("center");
  expect(left.gap).toBe(8);
  expect(left.flexGrow).toBe(1);
  expect(left.flexShrink).toBe(1);
  expect(left.minWidth).toBe(0);
  const iconWrap = rec(look.bookIconWrapStyle);
  expect(iconWrap.width).toBe(13);
  expect(iconWrap.height).toBe(13);
  expect(iconWrap.alignItems).toBe("center");
  expect(iconWrap.justifyContent).toBe("center");
  expect(iconWrap.flexShrink).toBe(0);
  const title = rec(look.titleStyle);
  expect(title.fontSize).toBe(14);
  expect(title.lineHeight).toBe(21);
  expect(title.fontWeight).toBe(600);
  expect(title.color).toBe("#09090bff");
  expect(title.fontVariant).toEqual(["tabular-nums"]);
  expect(title.flexShrink).toBe(0);
  const domains = rec(look.domainsStyle);
  expect(domains.flexDirection).toBe("row");
  expect(domains.alignItems).toBe("center");
  expect(domains.gap).toBe(4);
  expect(domains.flexShrink).toBe(1);
  expect(domains.minWidth).toBe(0);
  expect(domains.overflow).toBe("hidden");
  const chip = rec(look.domainChipStyle);
  expect(chip.fontFamily).toContain("ui-monospace");
  expect(chip.fontSize).toBe(13);
  expect(chip.lineHeight).toBe(19.5);
  expect(chip.color).toBe("#505056ff");
  expect(chip.backgroundColor).toBe("#fafafaff");
  expect(chip.borderRadius).toBe(6);
  expect(chip.paddingHorizontal).toBe(6);
  expect(chip.paddingVertical).toBe(2);
  expect(chip.flexShrink).toBe(1);
  expect(chip.minWidth).toBe(0);
  expect(chip.numberOfLines).toBe(1);
  expect(chip.textOverflow).toBe("ellipsis");
  const chevronWrap = rec(look.chevronWrapStyle);
  expect(chevronWrap.width).toBe(13);
  expect(chevronWrap.height).toBe(13);
  expect(chevronWrap.alignItems).toBe("center");
  expect(chevronWrap.justifyContent).toBe("center");
  expect(chevronWrap.flexShrink).toBe(0);
  const chevronOff = rec(look.chevronStyle(false));
  expect(chevronOff.width).toBe(13);
  expect(chevronOff.height).toBe(13);
  expect(chevronOff.transform).toBe("rotate(0deg)");
  expect(chevronOff.transformOrigin).toBe("center center");
  expect(chevronOff.transitionProperty).toBe("transform");
  expect(rec(look.chevronStyle(true)).transform).toBe("rotate(180deg)");
  expect(look.chevronTint).toBe("#64646bff");
  expect(look.bookIconTint).toBe("#505056ff");
  const body = rec(look.bodyStyle);
  expect(body.width).toBe("100%");
  expect(body.borderTopWidth).toBe(1);
  expect(body.borderTopColor).toBe(toneColor("tone-border-subtle"));
  expect(body.borderTopColor).toBe("#09090b0e");
  const grid = rec(look.gridStyle);
  expect(grid.flexDirection).toBe("row");
  expect(grid.flexWrap).toBe("wrap");
  expect(grid.gap).toBe(8);
  expect(grid.padding).toBe(12);
  expect(grid.minWidth).toBe(0);
  const card = rec(look.cardButtonStyle(false));
  expect(card.flexDirection).toBe("column");
  expect(card.alignItems).toBe("stretch");
  expect(card.justifyContent).toBe("flex-start");
  expect(card.gap).toBe(4);
  expect(card.borderRadius).toBe(16);
  expect(card.backgroundColor).toBe("#fafafaff");
  expect(card.padding).toBe(10);
  expect(card.flexGrow).toBe(1);
  expect(card.flexShrink).toBe(1);
  expect(card.flexBasis).toBe(200);
  expect(card.minWidth).toBe(0);
  expect(card.transitionProperty).toBe("background-color");
  expect(rec(look.cardButtonStyle(true)).backgroundColor).toBe("#09090b0a");
  expect(rec(look.cardHoverStyle).backgroundColor).toBe("#09090b0a");
  expect(String(rec(look.cardFocusVisibleStyle).boxShadow)).toContain("0 0");
  const topRow = rec(look.cardTopRowStyle);
  expect(topRow.flexDirection).toBe("row");
  expect(topRow.alignItems).toBe("center");
  expect(topRow.justifyContent).toBe("space-between");
  expect(topRow.gap).toBe(8);
  expect(topRow.width).toBe("100%");
  expect(topRow.minWidth).toBe(0);
  const cardTitle = rec(look.cardTitleStyle);
  expect(cardTitle.fontSize).toBe(14);
  expect(cardTitle.lineHeight).toBe(21);
  expect(cardTitle.fontWeight).toBe(600);
  expect(cardTitle.color).toBe("#09090bff");
  expect(cardTitle.fontVariant).toEqual(["tabular-nums"]);
  expect(cardTitle.flexGrow).toBe(1);
  expect(cardTitle.flexShrink).toBe(1);
  expect(cardTitle.minWidth).toBe(0);
  expect(cardTitle.numberOfLines).toBe(1);
  expect(cardTitle.textOverflow).toBe("ellipsis");
  const arrowWrap = rec(look.arrowWrapStyle);
  expect(arrowWrap.width).toBe(12);
  expect(arrowWrap.height).toBe(12);
  expect(arrowWrap.alignItems).toBe("center");
  expect(arrowWrap.justifyContent).toBe("center");
  expect(arrowWrap.flexShrink).toBe(0);
  const arrowOff = rec(look.arrowStyle(false));
  expect(arrowOff.width).toBe(12);
  expect(arrowOff.height).toBe(12);
  expect(arrowOff.transform).toBe("translate(0px, 0px)");
  expect(arrowOff.transitionProperty).toBe("transform");
  expect(rec(look.arrowStyle(true)).transform).toBe("translate(2px, -2px)");
  expect(look.arrowTint(false)).toBe("#64646bff");
  expect(look.arrowTint(true)).toBe("#09090bff");
  const cardDomain = rec(look.cardDomainStyle);
  expect(cardDomain.fontFamily).toContain("ui-monospace");
  expect(cardDomain.fontSize).toBe(13);
  expect(cardDomain.lineHeight).toBe(19.5);
  expect(cardDomain.color).toBe("#64646bff");
  expect(cardDomain.numberOfLines).toBe(1);
  expect(cardDomain.textOverflow).toBe("ellipsis");
  const excerpt = rec(look.cardExcerptStyle);
  expect(excerpt.fontSize).toBe(14);
  expect(excerpt.lineHeight).toBe(23);
  expect(excerpt.color).toBe("#505056ff");
  expect(excerpt.numberOfLines).toBe(2);
  expect(excerpt.textOverflow).toBe("ellipsis");
  expect(look.ink).toBe("#09090bff");
  expect(look.mutedInk).toBe("#505056ff");
  expect(look.faintInk).toBe("#64646bff");
});

test("sources bar static layout: header, domain chips, collapsed default, zh copy, long card and empty list", async () => {
  const app = await open("./entries/sources-bar.tsx", {
    colorScheme: "light",
    width: 720,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("id:sb-main-header", { timeout: 3000 });
  await app.wait(250);

  // Expanded main fixture geometry.
  expect(b(app.layout("id:sb-main"))).toEqual({ x: 16, y: 16, w: 512, h: 304 });
  expect(b(app.layout("id:sb-main-header"))).toEqual({ x: 17, y: 17, w: 510, h: 40 });
  expect(b(app.layout("id:sb-main-header-left"))).toEqual({ x: 31, y: 25, w: 457, h: 24 });
  expect(b(app.layout("id:sb-main-header-icon"))).toEqual({ x: 31, y: 30, w: 13, h: 13 });
  expect(b(app.layout("id:sb-main-title"))).toEqual({ x: 52, y: 26, w: 85, h: 21 });
  expect(app.texts("id:sb-main-title")).toEqual(["Sources (4)"]);
  expect(b(app.layout("id:sb-main-domains"))).toEqual({ x: 145, y: 25, w: 343, h: 24 });
  expect(b(app.layout("id:sb-main-domain-0"))).toEqual({ x: 145, y: 25, w: 85, h: 24 });
  expect(app.texts("id:sb-main-domain-0")).toEqual(["tonenote.app"]);
  expect(b(app.layout("id:sb-main-domain-1"))).toEqual({ x: 234, y: 25, w: 140, h: 24 });
  expect(app.texts("id:sb-main-domain-1")).toEqual(["handbook.tonenote.app"]);
  expect(b(app.layout("id:sb-main-domain-2"))).toEqual({ x: 378, y: 25, w: 110, h: 24 });
  expect(app.texts("id:sb-main-domain-2")).toEqual(["api.tonenote.app"]);
  expect(app.shows("id:sb-main-domain-3")).toBe(false);
  expect(b(app.layout("id:sb-main-chevron"))).toEqual({ x: 500, y: 30, w: 13, h: 13 });
  expect(b(app.layout("id:sb-main-body"))).toEqual({ x: 17, y: 57, w: 510, h: 262 });
  expect(b(app.layout("id:sb-main-grid"))).toEqual({ x: 17, y: 58, w: 510, h: 261 });

  // Header accessibility.
  expect(app.accessibility("id:sb-main-header")).toMatchObject({
    label: "Sources (4) tonenote.app handbook.tonenote.app api.tonenote.app",
    expanded: true,
  });

  // Four source cards laid out as two rows of two.
  expect(b(app.layout("id:sb-main-card-1"))).toEqual({ x: 29, y: 70, w: 239, h: 114 });
  expect(b(app.layout("id:sb-main-card-1-top"))).toEqual({ x: 39, y: 80, w: 219, h: 21 });
  expect(b(app.layout("id:sb-main-card-1-title"))).toEqual({ x: 39, y: 80, w: 199, h: 21 });
  expect(app.texts("id:sb-main-card-1-title")).toEqual(["[1] Doc Sync Spec v3.4"]);
  expect(b(app.layout("id:sb-main-card-1-arrow"))).toEqual({ x: 246, y: 84, w: 12, h: 12 });
  expect(b(app.layout("id:sb-main-card-1-domain"))).toEqual({ x: 39, y: 105, w: 219, h: 19 });
  expect(app.texts("id:sb-main-card-1-domain")).toEqual(["tonenote.app"]);
  expect(b(app.layout("id:sb-main-card-1-excerpt"))).toEqual({ x: 39, y: 128, w: 219, h: 46 });
  expect(app.texts("id:sb-main-card-1-excerpt")).toEqual([SOURCES[0]!.excerpt]);
  expect(app.accessibility("id:sb-main-card-1")!.label).toBe(
    `[1] Doc Sync Spec v3.4 tonenote.app ${SOURCES[0]!.excerpt}`,
  );
  expect(b(app.layout("id:sb-main-card-2"))).toEqual({ x: 276, y: 70, w: 239, h: 114 });
  expect(b(app.layout("id:sb-main-card-2-top"))).toEqual({ x: 286, y: 80, w: 219, h: 21 });
  expect(b(app.layout("id:sb-main-card-2-title"))).toEqual({ x: 286, y: 80, w: 199, h: 21 });
  expect(app.texts("id:sb-main-card-2-title")).toEqual(["[2] Offline Editing Guide"]);
  expect(b(app.layout("id:sb-main-card-2-arrow"))).toEqual({ x: 493, y: 84, w: 12, h: 12 });
  expect(b(app.layout("id:sb-main-card-2-domain"))).toEqual({ x: 286, y: 105, w: 219, h: 19 });
  expect(b(app.layout("id:sb-main-card-2-excerpt"))).toEqual({ x: 286, y: 128, w: 219, h: 46 });
  expect(b(app.layout("id:sb-main-card-3"))).toEqual({ x: 29, y: 192, w: 239, h: 115 });
  expect(b(app.layout("id:sb-main-card-3-title"))).toEqual({ x: 39, y: 202, w: 199, h: 21 });
  expect(app.texts("id:sb-main-card-3-title")).toEqual(["[3] Cursor Pagination Notes"]);
  expect(b(app.layout("id:sb-main-card-3-arrow"))).toEqual({ x: 246, y: 207, w: 12, h: 12 });
  expect(b(app.layout("id:sb-main-card-3-excerpt"))).toEqual({ x: 39, y: 251, w: 219, h: 46 });
  expect(b(app.layout("id:sb-main-card-4"))).toEqual({ x: 276, y: 192, w: 239, h: 115 });
  expect(app.texts("id:sb-main-card-4-title")).toEqual(["[4] Sync Conflict Policy"]);
  expect(b(app.layout("id:sb-main-card-4-arrow"))).toEqual({ x: 493, y: 207, w: 12, h: 12 });
  expect(b(app.layout("id:sb-main-card-4-excerpt"))).toEqual({ x: 286, y: 251, w: 219, h: 46 });
  expect(app.texts("id:sb-log")).toEqual(["none | none"]);

  // Light visual tokens.
  const rootStyle = app.viewStyle("id:sb-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:sb-main-header")?.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:sb-main-domain-0")?.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:sb-main-domain-0")?.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.viewStyle("id:sb-main-card-1")?.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:sb-main-card-1")?.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(sp(app, "sb-main-title")).toEqual(["#09090bff", 14, 600, 21]);
  expect(sp(app, "sb-main-card-1-title")).toEqual(["#09090bff", 14, 600, 21]);
  expect(sp(app, "sb-main-domain-0")).toEqual(["#505056ff", 13, 400, 19.5]);
  expect(sp(app, "sb-main-card-1-domain")).toEqual(["#64646bff", 13, 400, 19.5]);
  expect(sp(app, "sb-main-card-1-excerpt")).toEqual(["#505056ff", 14, 400, 23]);

  // Default collapsed fixture: header only, no body.
  expect(app.shows("id:sb-collapsed-body")).toBe(false);
  expect(b(app.layout("id:sb-collapsed"))).toEqual({ x: 16, y: 360, w: 512, h: 41 });
  expect(b(app.layout("id:sb-collapsed-header"))).toEqual({ x: 17, y: 361, w: 510, h: 39 });
  expect(app.texts("id:sb-collapsed-title")).toEqual(["Sources (4)"]);
  expect(app.accessibility("id:sb-collapsed-header")).toMatchObject({
    label: "Sources (4) tonenote.app handbook.tonenote.app api.tonenote.app",
    expanded: false,
  });

  // Chinese locale fixture.
  expect(b(app.layout("id:sb-zh"))).toEqual({ x: 16, y: 442, w: 512, h: 181 });
  expect(app.texts("id:sb-zh-title")).toEqual(["来源 (2)"]);
  expect(app.accessibility("id:sb-zh-header")!.label).toBe("来源 (2) tonenote.app handbook.tonenote.app");
  expect(b(app.layout("id:sb-zh-grid"))).toEqual({ x: 17, y: 483, w: 510, h: 139 });
  expect(b(app.layout("id:sb-zh-card-1"))).toEqual({ x: 29, y: 495, w: 239, h: 115 });
  expect(app.texts("id:sb-zh-card-1-title")).toEqual(["[1] 文档同步协议 v3.4"]);
  expect(b(app.layout("id:sb-zh-card-2"))).toEqual({ x: 276, y: 495, w: 239, h: 115 });
  expect(app.texts("id:sb-zh-card-2-title")).toEqual(["[2] 弱网离线编辑指南"]);
  expect(app.texts("id:sb-zh-log")).toEqual(["none | none"]);

  // Narrow single-source fixture: one full-width wrapped row, excerpt clamped to two lines.
  expect(b(app.layout("id:sb-one"))).toEqual({ x: 16, y: 663, w: 380, h: 181 });
  expect(b(app.layout("id:sb-one-header"))).toEqual({ x: 17, y: 664, w: 378, h: 40 });
  expect(b(app.layout("id:sb-one-domain-0"))).toEqual({ x: 145, y: 672, w: 191, h: 24 });
  expect(app.texts("id:sb-one-domain-0")).toEqual(["docs.example.tonenote.app"]);
  expect(b(app.layout("id:sb-one-card-only"))).toEqual({ x: 29, y: 717, w: 354, h: 114 });
  expect(b(app.layout("id:sb-one-card-only-title"))).toEqual({ x: 39, y: 727, w: 314, h: 21 });
  expect(app.texts("id:sb-one-card-only-title")).toEqual([
    "[7] Very Long Source Title That Should Truncate Inside A Narrow Card",
  ]);
  expect(b(app.layout("id:sb-one-card-only-arrow"))).toEqual({ x: 361, y: 731, w: 12, h: 12 });
  expect(b(app.layout("id:sb-one-card-only-domain"))).toEqual({ x: 39, y: 752, w: 334, h: 19 });
  expect(app.texts("id:sb-one-card-only-domain")).toEqual(["docs.example.tonenote.app"]);
  expect(b(app.layout("id:sb-one-card-only-excerpt"))).toEqual({ x: 39, y: 775, w: 334, h: 46 });

  // Empty list renders nothing.
  expect(app.shows("id:sb-empty")).toBe(false);
});

test("sources bar interactions: selection log, hover fill, collapse/expand and zh selection", async () => {
  const app = await open("./entries/sources-bar.tsx", {
    colorScheme: "light",
    width: 720,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("id:sb-main-header", { timeout: 3000 });

  // Pressing cards reports the source to onSelectSource and updates the log caption.
  await app.press("id:sb-main-card-2");
  await app.waitUntil(() => app.texts("id:sb-log")[0] === "2 | select:2", { timeout: 2000 });
  expect(app.texts("id:sb-log")).toEqual(["2 | select:2"]);
  await app.press("id:sb-main-card-4");
  await app.waitUntil(() => app.texts("id:sb-log")[0] === "4 | select:2 ; select:4", { timeout: 2000 });
  expect(app.texts("id:sb-log")).toEqual(["4 | select:2 ; select:4"]);

  // Hovering a card paints the hover fill; moving to another card clears the first.
  expect(app.viewStyle("id:sb-main-card-1")?.backgroundColor).toBe("#fafafaff");
  await app.hover("id:sb-main-card-1");
  await app.waitUntil(() => app.viewStyle("id:sb-main-card-1")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  await app.hover("id:sb-main-card-2");
  await app.waitUntil(() => app.viewStyle("id:sb-main-card-2")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  await app.waitUntil(() => app.viewStyle("id:sb-main-card-1")?.backgroundColor === "#fafafaff", {
    timeout: 2000,
  });

  // Header disclosure closes the initially expanded body and flips the accessibility state.
  await app.press("id:sb-main-header");
  await app.waitUntil(() => !app.shows("id:sb-main-body"), { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:sb-main-body")).toBe(false);
  expect(app.accessibility("id:sb-main-header")).toMatchObject({
    label: "Sources (4) tonenote.app handbook.tonenote.app api.tonenote.app",
    expanded: false,
  });
  const closedRoot = b(app.layout("id:sb-main"));
  expect(closedRoot.x).toBe(16);
  expect(closedRoot.y).toBe(16);
  expect(closedRoot.w).toBe(512);
  expect(closedRoot.h).toBeGreaterThanOrEqual(40);
  expect(closedRoot.h).toBeLessThanOrEqual(43);

  // Header disclosure opens the initially collapsed fixture.
  await app.press("id:sb-collapsed-header");
  await app.waitUntil(() => app.shows("id:sb-collapsed-body"), { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:sb-collapsed-body")).toBe(true);
  expect(app.accessibility("id:sb-collapsed-header")!.expanded).toBe(true);
  expect(app.accessibility("id:sb-collapsed-header")!.label).toBe(
    "Sources (4) tonenote.app handbook.tonenote.app api.tonenote.app",
  );
  const openRoot = b(app.layout("id:sb-collapsed"));
  expect(openRoot.x).toBe(16);
  expect(openRoot.w).toBe(512);
  expect(openRoot.h).toBeGreaterThanOrEqual(302);
  expect(openRoot.h).toBeLessThanOrEqual(305);
  expect(b(app.layout("id:sb-collapsed-body"))).toMatchObject({ x: 17, w: 510, h: 262 });
  expect(b(app.layout("id:sb-collapsed-grid"))).toMatchObject({ x: 17, w: 510 });
  const openedCard = b(app.layout("id:sb-collapsed-card-1"));
  expect(openedCard.x).toBe(29);
  expect(openedCard.w).toBe(239);
  expect(openedCard.h).toBeGreaterThanOrEqual(114);
  expect(openedCard.h).toBeLessThanOrEqual(115);

  // A second press closes it again.
  await app.press("id:sb-collapsed-header");
  await app.waitUntil(() => !app.shows("id:sb-collapsed-body"), { timeout: 3000 });
  expect(app.shows("id:sb-collapsed-body")).toBe(false);
  expect(app.accessibility("id:sb-collapsed-header")!.expanded).toBe(false);

  // Chinese fixture selection logs through its own caption.
  await app.press("id:sb-zh-card-2");
  await app.waitUntil(() => app.texts("id:sb-zh-log")[0] === "2 | select:2", { timeout: 2000 });
  expect(app.texts("id:sb-zh-log")).toEqual(["2 | select:2"]);
});

test("sources bar dark theme: surface, rules, chips, cards, hover fill and text tokens", async () => {
  const app = await open("./entries/sources-bar.tsx", {
    colorScheme: "dark",
    width: 720,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("id:sb-main-header", { timeout: 3000 });
  await app.wait(250);

  const rootStyle = app.viewStyle("id:sb-main")!;
  expect(rootStyle.backgroundColor).toBe("#171719ff");
  expect(rootStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(rootStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(rootStyle.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  const bodyStyle = app.viewStyle("id:sb-main-body")!;
  expect(bodyStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(bodyStyle.borderColors![0]).toBe("#ffffff0f");

  const chipBg = app.viewStyle("id:sb-main-domain-0")!.backgroundColor;
  const cardBg = app.viewStyle("id:sb-main-card-1")!.backgroundColor;
  expect(typeof chipBg).toBe("string");
  expect(chipBg).toBeTruthy();
  expect(cardBg).toBe(chipBg);
  expect(chipBg).not.toBe("#fafafaff");
  expect(app.viewStyle("id:sb-main-domain-0")?.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.viewStyle("id:sb-main-card-1")?.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(sp(app, "sb-main-title")).toEqual(["#fafafaff", 14, 600, 21]);
  expect(sp(app, "sb-main-domain-0")).toEqual(["#b4b4baff", 13, 400, 19.5]);
  expect(sp(app, "sb-main-card-1-title")).toEqual(["#fafafaff", 14, 600, 21]);
  expect(sp(app, "sb-main-card-1-domain")).toEqual(["#94949bff", 13, 400, 19.5]);
  expect(sp(app, "sb-main-card-1-excerpt")).toEqual(["#b4b4baff", 14, 400, 23]);

  await app.hover("id:sb-main-card-1");
  await app.waitUntil(() => app.viewStyle("id:sb-main-card-1")?.backgroundColor === "#ffffff11", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:sb-main-card-1")!.backgroundColor).toBe("#ffffff11");
});
