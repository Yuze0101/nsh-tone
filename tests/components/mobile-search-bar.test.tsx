import { expect, open, test } from "nsh/test";
import {
  isChineseLocale,
  MOBILE_SEARCH_ZOOM_SAFE_FONT_SIZE,
  nextMobileSearchSuggestionIndex,
  resolveMobileSearchCancelLabel,
  resolveMobileSearchInputFontSize,
  resolveMobileSearchPanelMode,
  resolveMobileSearchPlaceholder,
  shouldShowMobileSearchCancel,
} from "nsh-tone";

test("mobile search helpers resolve copy, cancel visibility, panel mode, suggestion index and font size", () => {
  // Locale detection and localized copy.
  expect(isChineseLocale("zh")).toBe(true);
  expect(isChineseLocale("zh-CN")).toBe(true);
  expect(isChineseLocale(" ZH-tw ")).toBe(true);
  expect(isChineseLocale("en")).toBe(false);
  expect(isChineseLocale("")).toBe(false);
  expect(isChineseLocale(undefined)).toBe(false);

  expect(resolveMobileSearchPlaceholder("en")).toBe("Search…");
  expect(resolveMobileSearchPlaceholder("zh-CN")).toBe("搜索商品、内容或服务…");
  expect(resolveMobileSearchPlaceholder("zh-CN", "搜索")).toBe("搜索");
  expect(resolveMobileSearchPlaceholder("en", "Find items")).toBe("Find items");

  expect(resolveMobileSearchCancelLabel("en")).toBe("Cancel");
  expect(resolveMobileSearchCancelLabel("zh-TW")).toBe("取消");
  expect(resolveMobileSearchCancelLabel("en", "Dismiss")).toBe("Dismiss");
  expect(resolveMobileSearchCancelLabel("zh", "返回")).toBe("返回");

  // Cancel visibility: focus mode = focused or non-empty; always; never.
  expect(shouldShowMobileSearchCancel(undefined, false, false)).toBe(false);
  expect(shouldShowMobileSearchCancel(undefined, true, false)).toBe(true);
  expect(shouldShowMobileSearchCancel(undefined, false, true)).toBe(true);
  expect(shouldShowMobileSearchCancel("focus", false, false)).toBe(false);
  expect(shouldShowMobileSearchCancel("always", false, false)).toBe(true);
  expect(shouldShowMobileSearchCancel("never", true, true)).toBe(false);

  // Panel mode: discovery on empty query with recent/hot; suggestions while typing.
  expect(resolveMobileSearchPanelMode("", 0, 0, 3)).toBe("none");
  expect(resolveMobileSearchPanelMode("   ", 0, 0, 0)).toBe("none");
  expect(resolveMobileSearchPanelMode("", 2, 0, 0)).toBe("discovery");
  expect(resolveMobileSearchPanelMode("", 0, 1, 0)).toBe("discovery");
  expect(resolveMobileSearchPanelMode("", 1, 1, 0)).toBe("discovery");
  expect(resolveMobileSearchPanelMode("a", 2, 2, 0)).toBe("none");
  expect(resolveMobileSearchPanelMode("a", 0, 0, 3)).toBe("suggestions");
  expect(resolveMobileSearchPanelMode("  a ", 0, 0, 1)).toBe("suggestions");
  expect(resolveMobileSearchPanelMode("a", 2, 2, 2)).toBe("suggestions");

  // Suggestion index wraps both ways and starts from -1.
  expect(nextMobileSearchSuggestionIndex(-1, 0, 1)).toBe(-1);
  expect(nextMobileSearchSuggestionIndex(-1, 3, 1)).toBe(0);
  expect(nextMobileSearchSuggestionIndex(0, 3, 1)).toBe(1);
  expect(nextMobileSearchSuggestionIndex(2, 3, 1)).toBe(0);
  expect(nextMobileSearchSuggestionIndex(-1, 3, -1)).toBe(2);
  expect(nextMobileSearchSuggestionIndex(0, 3, -1)).toBe(2);
  expect(nextMobileSearchSuggestionIndex(1, 3, -1)).toBe(0);
  expect(nextMobileSearchSuggestionIndex(0, 1, 1)).toBe(0);
  expect(nextMobileSearchSuggestionIndex(0, 1, -1)).toBe(0);

  // 16px zoom-safe input under 640pt, caption above.
  expect(MOBILE_SEARCH_ZOOM_SAFE_FONT_SIZE).toBe(16);
  expect(resolveMobileSearchInputFontSize(390, 14)).toBe(16);
  expect(resolveMobileSearchInputFontSize(639, 14)).toBe(16);
  expect(resolveMobileSearchInputFontSize(640, 14)).toBe(14);
  expect(resolveMobileSearchInputFontSize(900, 14)).toBe(14);
});

test("ToneMobileSearchBar renders the pill field, discovery panel and suggestion listbox", async () => {
  const app = await open("./entries/mobile-search-bar.tsx", {
    colorScheme: "light",
    width: 390,
    height: 1100,
    platform: "linux",
  });
  await app.wait(200);

  // Closed: search region, subtle 40pt pill, 311pt input, no cancel/clear/panel.
  expect(app.accessibility("id:msb-main")!.role).toBe("search");
  expect(app.layout("id:msb-main")).toMatchObject({ x: 16, y: 16, width: 360, height: 40 });
  expect(app.layout("id:msb-main-field")).toMatchObject({ x: 16, y: 16, width: 360, height: 40 });
  const idleField = app.viewStyle("id:msb-main-field")!;
  expect(idleField.backgroundColor).toBe("#fafafaff");
  expect(idleField.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(idleField.borderColors![0]).toBe("#00000000");
  expect(app.layout("id:msb-main-input")).toMatchObject({ x: 52, y: 24, width: 311, height: 24 });
  const inputAcc = app.accessibility("id:msb-main-input")!;
  expect(inputAcc.label).toBe("Search products");
  expect(app.shows("id:msb-main-cancel")).toBe(false);
  expect(app.shows("id:msb-main-clear")).toBe(false);
  expect(app.shows("id:msb-main-panel")).toBe(false);

  // Focus with empty query: focused surface + halo, cancel reveals, discovery panel.
  await app.type("id:msb-main-input", "");
  await app.wait(250);
  expect(app.texts("id:msb-log")).toEqual(["focus:true"]);
  const focusedField = app.viewStyle("id:msb-main-field")!;
  expect(focusedField.backgroundColor).toBe("#ffffffff");
  expect(focusedField.borderColors![0]).toBe("#09090bff");
  expect(focusedField.boxShadow![0]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 3, color: "#09090b29" });
  expect(app.layout("id:msb-main-field")).toMatchObject({ x: 16, y: 16, width: 289, height: 40 });
  expect(app.layout("id:msb-main-cancel")).toMatchObject({ x: 313, y: 18, width: 63, height: 36 });
  const cancelText = app.spanStyle("id:msb-main-cancel >> text:Cancel >> nth=0")!;
  expect(cancelText.color).toBe("#323236ff");
  expect(cancelText.fontSize).toBe(14);
  expect(cancelText.fontWeight).toBe(500);
  expect(cancelText.lineHeight).toBe(21);
  expect(app.accessibility("id:msb-main-cancel")!.label).toBe("Cancel");

  // Discovery panel surface, scroll viewport, recent and trending sections.
  expect(app.layout("id:msb-main-panel")).toMatchObject({ x: 16, y: 66, width: 360, height: 240 });
  const panelStyle = app.viewStyle("id:msb-main-panel")!;
  expect(panelStyle.backgroundColor).toBe("#ffffffff");
  expect(panelStyle.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(panelStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(panelStyle.boxShadow!.length).toBe(2);
  expect(app.layout("id:msb-main-panel-scroll")).toMatchObject({ x: 17, y: 67, width: 358, height: 238 });
  expect(app.layout("id:msb-main-recent")).toMatchObject({ x: 31, y: 81, width: 330, height: 102 });
  expect(app.layout("id:msb-main-hot")).toMatchObject({ x: 31, y: 197, width: 330, height: 98 });
  const recentHeading = app.spanStyle("id:msb-main-recent-heading >> text:Recent >> nth=0")!;
  expect(recentHeading.fontSize).toBe(13);
  expect(recentHeading.fontWeight).toBe(500);
  expect(recentHeading.lineHeight).toBeCloseTo(19.5, 1);
  expect(recentHeading.color).toBe("#505056ff");
  expect(app.texts("id:msb-main-hot-heading")).toEqual(["Trending"]);
  expect(app.layout("id:msb-main-recent-clear")).toMatchObject({ x: 337, y: 81, width: 24, height: 24 });
  expect(app.viewStyle("id:msb-main-recent-clear")!.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.accessibility("id:msb-main-recent-clear")!.label).toBe("Clear recent searches");

  // Pill chips: 32pt tall, pill corners, subtle fill + border, 13/400 secondary text, wrap.
  expect(app.layout("id:msb-main-recent-0")).toMatchObject({ x: 31, y: 113, width: 162, height: 32 });
  expect(app.layout("id:msb-main-recent-1")).toMatchObject({ x: 199, y: 113, width: 162, height: 32 });
  expect(app.layout("id:msb-main-recent-2")).toMatchObject({ x: 31, y: 151, width: 91, height: 32 });
  expect(app.layout("id:msb-main-hot-0")).toMatchObject({ x: 31, y: 225, width: 141, height: 32 });
  expect(app.layout("id:msb-main-hot-1")).toMatchObject({ x: 178, y: 225, width: 105, height: 32 });
  const chipStyle = app.viewStyle("id:msb-main-recent-0")!;
  expect(chipStyle.backgroundColor).toBe("#fafafaff");
  expect(chipStyle.borderColors![0]).toBe("#e8e8ebff");
  expect(chipStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const chipText = app.spanStyle("id:msb-main-recent-0 >> text:wireless headphones >> nth=0")!;
  expect(chipText.fontSize).toBe(13);
  expect(chipText.fontWeight).toBe(400);
  expect(chipText.lineHeight).toBeCloseTo(19.5, 1);
  expect(chipText.color).toBe("#323236ff");
  expect(app.accessibility("id:msb-main-recent-0")!.label).toBe("wireless headphones");

  // Hover a chip: hover fill, border-hover edge and ink text.
  await app.hover("id:msb-main-hot-0");
  await app.wait(120);
  const hoveredChip = app.viewStyle("id:msb-main-hot-0")!;
  expect(hoveredChip.backgroundColor).toBe("#09090b0a");
  expect(hoveredChip.borderColors![0]).toBe("#717176ff");
  expect(app.spanStyle("id:msb-main-hot-0 >> text:Noise cancelling >> nth=0")!.color).toBe("#09090bff");

  // Typing shows suggestions: 44pt rows, 14pt ink text, clear button, listbox semantics.
  await app.type("id:msb-main-input", "head");
  await app.wait(250);
  expect(app.layout("id:msb-main-panel")).toMatchObject({ x: 16, y: 66, width: 360, height: 209 });
  const listbox = app.accessibility("id:msb-main-listbox")!;
  expect(listbox.role).toBe("listbox");
  expect(listbox.label).toBe("Search suggestions");
  expect(listbox.children!.map((c) => c.label)).toEqual([
    "wireless headphones",
    "headphone stand",
    "headphones case",
    "headphone adapter",
  ]);
  expect(app.layout("id:msb-main-suggestion-0")).toMatchObject({ x: 31, y: 81, width: 330, height: 44 });
  expect(app.layout("id:msb-main-suggestion-1")).toMatchObject({ x: 31, y: 126, width: 330, height: 44 });
  expect(app.viewStyle("id:msb-main-suggestion-0")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const sugText = app.spanStyle("id:msb-main-suggestion-0 >> text:wireless headphones >> nth=0")!;
  expect(sugText.fontSize).toBe(14);
  expect(sugText.fontWeight).toBe(400);
  expect(sugText.lineHeight).toBe(21);
  expect(sugText.color).toBe("#09090bff");
  expect(app.layout("id:msb-main-clear")).toMatchObject({ x: 272, y: 26, width: 20, height: 20 });
  expect(app.viewStyle("id:msb-main-clear")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.accessibility("id:msb-main-clear")!.label).toBe("Clear search");
  expect(app.accessibility("id:msb-main-suggestion-0")!.role).toBe("option");
  expect(app.accessibility("id:msb-main-suggestion-0")!.selected).toBe(false);

  // Down/Up cycle the active suggestion highlight.
  await app.keyboard.press("ArrowDown");
  await app.wait(120);
  expect(app.accessibility("id:msb-main-suggestion-0")!.selected).toBe(true);
  expect(app.viewStyle("id:msb-main-suggestion-0")!.backgroundColor).toBe("#09090b0f");
  await app.keyboard.press("ArrowDown");
  await app.wait(120);
  expect(app.accessibility("id:msb-main-suggestion-0")!.selected).toBe(false);
  expect(app.viewStyle("id:msb-main-suggestion-0")!.backgroundColor).toBeUndefined();
  expect(app.accessibility("id:msb-main-suggestion-1")!.selected).toBe(true);
  expect(app.viewStyle("id:msb-main-suggestion-1")!.backgroundColor).toBe("#09090b0f");
  await app.keyboard.press("ArrowUp");
  await app.wait(120);
  expect(app.accessibility("id:msb-main-suggestion-0")!.selected).toBe(true);
  expect(app.accessibility("id:msb-main-suggestion-1")!.selected).toBe(false);
  await app.keyboard.press("ArrowUp");
  await app.wait(120);
  expect(app.accessibility("id:msb-main-suggestion-3")!.selected).toBe(true);
  await app.keyboard.press("ArrowDown");
  await app.wait(120);
  expect(app.accessibility("id:msb-main-suggestion-0")!.selected).toBe(true);

  // Enter picks the active suggestion, reports pick + submit and ends focus.
  await app.keyboard.press("Enter");
  await app.wait(250);
  // Down/Up navigation returned to index 0 ("wireless headphones") before Enter.
  expect(app.texts("id:msb-log")[0]).toContain("change:wireless headphones");
  expect(app.texts("id:msb-log")[0]).toContain("pick:wireless headphones");
  expect(app.texts("id:msb-log")[0]).toContain("submit:wireless headphones");
  expect(app.texts("id:msb-log")[0]).toMatch(/focus:false$/);
  expect(app.shows("id:msb-main-panel")).toBe(false);
  expect(app.shows("id:msb-main-cancel")).toBe(true);
  expect(app.shows("id:msb-main-clear")).toBe(true);
});

test("ToneMobileSearchBar picks terms, clears, cancels, submits and localizes zh states", async () => {
  const app = await open("./entries/mobile-search-bar.tsx", {
    colorScheme: "light",
    width: 390,
    height: 1500,
    platform: "linux",
  });
  await app.wait(200);

  // Pressing a trending chip picks it (change, pick, submit, blur).
  await app.type("id:msb-main-input", "");
  await app.wait(200);
  await app.press("id:msb-main-hot-0");
  await app.wait(250);
  expect(app.texts("id:msb-log")).toEqual([
    "focus:true · change:Noise cancelling · pick:Noise cancelling · submit:Noise cancelling · focus:false",
  ]);
  expect(app.shows("id:msb-main-panel")).toBe(false);

  // Refocus clears query, discovery returns; clearing recent keeps the panel and hot section.
  await app.type("id:msb-main-input", "");
  await app.wait(150);
  await app.press("id:msb-main-clear");
  await app.wait(250);
  expect(app.layout("id:msb-main-panel")).toMatchObject({ x: 16, y: 66, width: 360, height: 240 });
  await app.press("id:msb-main-recent-clear");
  await app.wait(250);
  expect(app.shows("id:msb-main-recent")).toBe(false);
  expect(app.shows("id:msb-main-hot")).toBe(true);
  expect(app.layout("id:msb-main-panel")).toMatchObject({ x: 16, y: 66, width: 360, height: 128 });
  expect(app.texts("id:msb-log")[0]).toContain("clear-recent");

  // Long suggestion list clamps the panel to 240pt; pressing a row picks it.
  await app.type("id:msb-main-input", "c");
  await app.wait(250);
  expect(app.layout("id:msb-main-panel")).toMatchObject({ x: 16, y: 66, width: 360, height: 240 });
  expect(app.shows("id:msb-main-suggestion-6")).toBe(true);
  await app.press("id:msb-main-suggestion-2");
  await app.wait(250);
  const afterSuggestion = app.texts("id:msb-log")[0]!;
  expect(afterSuggestion).toContain("pick:usb-c hub");
  expect(afterSuggestion).toContain("submit:usb-c hub");
  expect(afterSuggestion).toMatch(/focus:false$/);
  expect(app.shows("id:msb-main-panel")).toBe(false);

  // With no matching suggestions Enter submits the trimmed query and blurs.
  await app.type("id:msb-main-input", "");
  await app.wait(150);
  await app.press("id:msb-main-clear");
  await app.wait(200);
  await app.type("id:msb-main-input", "  xyz  ");
  await app.wait(200);
  expect(app.shows("id:msb-main-panel")).toBe(false);
  await app.keyboard.press("Enter");
  await app.wait(250);
  expect(app.texts("id:msb-log")[0]).toContain("submit:xyz");
  expect(app.texts("id:msb-log")[0]).toMatch(/focus:false$/);

  // Cancel button clears the query, calls onCancel and hides itself.
  await app.type("id:msb-main-input", "hello");
  await app.wait(150);
  expect(app.layout("id:msb-main-cancel")).toMatchObject({ x: 313, y: 18, width: 63, height: 36 });
  await app.press("id:msb-main-cancel");
  await app.wait(250);
  const afterCancel = app.texts("id:msb-log")[0]!;
  expect(afterCancel).toMatch(/change: · focus:false · cancel$/);
  expect(app.shows("id:msb-main-panel")).toBe(false);
  expect(app.shows("id:msb-main-cancel")).toBe(false);

  // Escape clears and cancels while focused.
  await app.type("id:msb-main-input", "");
  await app.wait(150);
  await app.type("id:msb-main-input", "abc");
  await app.wait(150);
  await app.keyboard.press("Escape");
  await app.wait(250);
  const afterEscape = app.texts("id:msb-log")[0]!;
  expect(afterEscape).toContain("cancel");
  expect(app.shows("id:msb-main-panel")).toBe(false);
  expect(app.shows("id:msb-main-clear")).toBe(false);

  // showCancel variants and disabled state.
  expect(app.texts("id:msb-always-cancel")).toEqual(["Dismiss"]);
  await app.type("id:msb-always-input", "abc");
  await app.wait(150);
  await app.press("id:msb-always-cancel");
  await app.wait(200);
  const alwaysLog = app.texts("id:msb-always-log")[0]!;
  expect(alwaysLog).toContain("change:initialabc");
  expect(alwaysLog).toMatch(/change: · cancel$/);
  // Cancel stays visible in "always" mode even when cleared and unfocused.
  expect(app.shows("id:msb-always-cancel")).toBe(true);
  expect(app.shows("id:msb-never-cancel")).toBe(false);
  expect(app.enabled("id:msb-disabled-input")).toBe(false);
  expect(app.accessibility("id:msb-disabled-input")!.disabled).toBe(true);
  expect(app.viewStyle("id:msb-disabled-field")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.shows("id:msb-disabled-cancel")).toBe(true);
  expect(app.shows("id:msb-disabled-clear")).toBe(false);

  // Uncontrolled bar updates its text; clear removes the clear button and keeps cancel.
  await app.type("id:msb-plain-input", "abc");
  await app.wait(200);
  expect(app.shows("id:msb-plain-clear")).toBe(true);
  expect(app.shows("id:msb-plain-cancel")).toBe(true);
  await app.press("id:msb-plain-clear");
  await app.wait(200);
  expect(app.shows("id:msb-plain-clear")).toBe(false);
  expect(app.shows("id:msb-plain-cancel")).toBe(true);
  expect(app.texts("id:msb-log")[0]).toContain("plain-focus:true");

  // Zh: placeholder, discovery headings/chips, suggestions, cancel/clear labels.
  expect(app.accessibility("id:msb-zh-input")!.label).toBe("搜索商品、内容或服务…");
  await app.type("id:msb-zh-input", "");
  await app.wait(200);
  expect(app.texts("id:msb-zh-recent-heading")).toEqual(["最近搜索"]);
  expect(app.texts("id:msb-zh-hot-heading")).toEqual(["热门搜索"]);
  expect(app.accessibility("id:msb-zh-recent-clear")!.label).toBe("清空最近搜索");
  expect(app.texts("id:msb-zh-cancel")).toEqual(["取消"]);
  await app.type("id:msb-zh-input", "耳机");
  await app.wait(250);
  const zhPanel = app.texts("id:msb-zh-panel").join("|");
  expect(zhPanel).toContain("耳机 Pro");
  expect(zhPanel).toContain("耳机 保护套");
  expect(app.accessibility("id:msb-zh-listbox")!.label).toBe("搜索建议");
  expect(app.accessibility("id:msb-zh-clear")!.label).toBe("清空搜索");
  await app.press("id:msb-zh-clear");
  await app.wait(200);
  expect(app.shows("id:msb-zh-clear")).toBe(false);
  expect(app.texts("id:msb-zh-recent-heading")).toEqual(["最近搜索"]);
  await app.type("id:msb-zh-input", "耳机");
  await app.wait(250);
  await app.keyboard.press("ArrowDown");
  await app.wait(120);
  await app.keyboard.press("Enter");
  await app.wait(250);
  expect(app.texts("id:msb-zh-log")).toEqual(["pick:耳机 Pro · submit:耳机 Pro"]);
});

test("ToneMobileSearchBar follows dark tokens for field, panel, chips and cancel", async () => {
  const app = await open("./entries/mobile-search-bar.tsx", {
    colorScheme: "dark",
    width: 390,
    height: 1100,
    platform: "linux",
  });
  await app.wait(200);
  await app.type("id:msb-main-input", "");
  await app.wait(250);
  const field = app.viewStyle("id:msb-main-field")!;
  expect(field.backgroundColor).toBe("#171719ff");
  expect(field.borderColors![0]).toBe("#fafafaff");
  expect(field.boxShadow![0]).toMatchObject({ x: 0, y: 0, blur: 0, spread: 3, color: "#fafafa38" });
  const panel = app.viewStyle("id:msb-main-panel")!;
  expect(panel.backgroundColor).toBe("#171719ff");
  expect(panel.borderColors![0]).toBe("#262629ff");
  expect(panel.boxShadow).toEqual([
    { x: 0, y: 1, blur: 2, spread: 0, color: "#00000052", inset: false },
  ]);
  expect(app.spanStyle("id:msb-main-recent-heading >> text:Recent >> nth=0")!.color).toBe("#b4b4baff");
  const chip = app.viewStyle("id:msb-main-recent-0")!;
  expect(chip.backgroundColor).toBe("#121213ff");
  expect(chip.borderColors![0]).toBe("#262629ff");
  expect(app.spanStyle("id:msb-main-recent-0 >> text:wireless headphones >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:msb-main-cancel >> text:Cancel >> nth=0")!.color).toBe("#d4d4d8ff");
});
