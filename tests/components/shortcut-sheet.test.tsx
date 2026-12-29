import { expect, open, test } from "nsh/test";
import {
  SHORTCUT_SHEET_CHORD_TIMEOUT_MS,
  SHORTCUT_SHEET_DIALOG_WIDTH,
  SHORTCUT_SHEET_LIST_MAX_HEIGHT,
  SHORTCUT_SHEET_TOGGLE_ID,
  filterShortcutGroups,
  formatToneShortcutTokens,
  isMacPlatform,
  normalizeShortcutKeyToken,
  resolveShortcutSheetEntries,
  resolveShortcutSheetLabels,
  shortcutSheetLook,
  shortcutStrokes,
  toNshKeystroke,
  toneColor,
  type ToneRegisteredShortcut,
  type ToneShortcutSheetEntry,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;

const REGISTERED: ToneRegisteredShortcut[] = [
  { id: "search", keys: "mod+k", label: "Quick search", group: "Navigation", enabled: true },
  { id: "sidebar", keys: "mod+b", label: "Toggle sidebar", group: "Layout", enabled: true },
  { id: "off", keys: "mod+d", label: "Disabled", group: "File", enabled: false },
  { id: "chord", keys: "g c", label: "Go", group: "Navigation", enabled: true },
];

test("ToneShortcutSheet look helpers: constants, token format, keystroke mapping, entries, filtering and styles", () => {
  expect(SHORTCUT_SHEET_DIALOG_WIDTH).toBe(448);
  expect(SHORTCUT_SHEET_LIST_MAX_HEIGHT).toBe(340);
  expect(SHORTCUT_SHEET_CHORD_TIMEOUT_MS).toBe(800);
  expect(SHORTCUT_SHEET_TOGGLE_ID).toBe("tone-sheet-toggle");

  // Token formatting: mac symbols vs Ctrl/Shift/Alt names, named keys and chord joiner.
  expect(formatToneShortcutTokens("mod+k", true)).toEqual(["⌘", "K"]);
  expect(formatToneShortcutTokens("mod+shift+s", true)).toEqual(["⌘", "⇧", "S"]);
  expect(formatToneShortcutTokens("mod+alt+shift+z", true)).toEqual(["⌘", "⌥", "⇧", "Z"]);
  expect(formatToneShortcutTokens("mod+k", false)).toEqual(["Ctrl", "K"]);
  expect(formatToneShortcutTokens("mod+shift+s", false)).toEqual(["Ctrl", "Shift", "S"]);
  expect(formatToneShortcutTokens("alt+enter", false)).toEqual(["Alt", "↵"]);
  expect(formatToneShortcutTokens("esc", false)).toEqual(["Esc"]);
  expect(formatToneShortcutTokens("g c", false)).toEqual(["G", "then", "C"]);
  expect(formatToneShortcutTokens("g i", true)).toEqual(["G", "then", "I"]);
  expect(formatToneShortcutTokens("  ", true)).toEqual([]);
  expect(formatToneShortcutTokens("shift+?", true)).toEqual(["⇧", "?"]);

  // Normalization, strokes and platform detection.
  expect(normalizeShortcutKeyToken(" ")).toBe("space");
  expect(normalizeShortcutKeyToken("Escape")).toBe("esc");
  expect(normalizeShortcutKeyToken("K")).toBe("k");
  expect(shortcutStrokes("  g   c ")).toEqual(["g", "c"]);
  expect(shortcutStrokes("   ")).toEqual([]);
  expect(isMacPlatform("macos")).toBe(true);
  expect(isMacPlatform("ios")).toBe(true);
  expect(isMacPlatform("linux")).toBe(false);
  expect(isMacPlatform("windows")).toBe(false);
  expect(isMacPlatform(null)).toBe(false);

  // Tone stroke → NSH keymap keystroke.
  expect(toNshKeystroke("mod+k")).toBe("mod+k");
  expect(toNshKeystroke("meta+k")).toBe("mod+k");
  expect(toNshKeystroke("cmd+k")).toBe("mod+k");
  expect(toNshKeystroke("ctrl+shift+p")).toBe("ctrl+shift+p");
  expect(toNshKeystroke("alt+enter")).toBe("alt+enter");
  expect(toNshKeystroke("option+up")).toBe("alt+up");
  expect(toNshKeystroke("shift+?")).toBe("shift+/");
  expect(toNshKeystroke("?")).toBe("shift+/");
  expect(toNshKeystroke("mod+/")).toBe("mod+/");
  expect(toNshKeystroke("mod+plus")).toBe("mod+=");
  expect(toNshKeystroke("mod+minus")).toBe("mod+-");
  expect(toNshKeystroke("mod+\\")).toBe("mod+\\");
  expect(toNshKeystroke("mod+bracketleft")).toBeNull();
  expect(toNshKeystroke("mod+]")).toBe("mod+]");
  expect(toNshKeystroke("escape")).toBe("escape");
  expect(toNshKeystroke("return")).toBe("enter");
  expect(toNshKeystroke("space")).toBe("space");
  expect(toNshKeystroke("f5")).toBe("f5");
  expect(toNshKeystroke("mod+f12")).toBe("mod+f12");
  expect(toNshKeystroke("")).toBeNull();
  expect(toNshKeystroke("mod")).toBeNull();
  expect(toNshKeystroke("hyper+k")).toBeNull();

  // Labels: en / zh and overrides.
  const en = resolveShortcutSheetLabels("en");
  expect(en).toMatchObject({
    title: "Keyboard Shortcuts",
    placeholder: "Filter shortcuts...",
    empty: "No matching shortcuts",
    close: "Close",
    then: "then",
    general: "General",
    system: "System",
    toggleLabel: "Toggle shortcuts sheet",
  });
  const zh = resolveShortcutSheetLabels("zh-CN");
  expect(zh).toMatchObject({
    title: "键盘快捷键",
    placeholder: "搜索快捷键或动作...",
    empty: "未找到匹配的快捷键",
    close: "关闭",
    then: "后",
    general: "通用",
    system: "系统",
    toggleLabel: "打开快捷键速查表",
  });
  expect(resolveShortcutSheetLabels("en", { title: "Hotkeys", placeholder: "Find" })).toMatchObject({
    title: "Hotkeys",
    placeholder: "Find",
    empty: "No matching shortcuts",
  });

  // Entries: enabled registered shortcuts, extras (default group "General"), system toggle appended.
  const entries = resolveShortcutSheetEntries(REGISTERED, [
    { id: "x-zen", keys: "mod+[", label: "Zen mode", group: "View" },
    { id: "x-palette", keys: "mod+p", label: "Open palette" },
  ], "en");
  expect(entries.map((e) => e.id)).toEqual(["search", "sidebar", "chord", "x-zen", "x-palette", "tone-sheet-toggle"]);
  expect(entries[2].group).toBe("Navigation");
  expect(entries[4].group).toBe("General");
  expect(entries[5]).toMatchObject({
    keys: "shift+?",
    label: "Toggle shortcuts sheet",
    group: "System",
  });
  // Extra with a registered id replaces it; existing toggle id is not appended again.
  const replaced = resolveShortcutSheetEntries(
    [{ id: "search", keys: "mod+k", label: "Quick search", group: "", enabled: true }],
    [
      { id: "search", keys: "mod+f", label: "Find", group: "Navigation" },
      { id: SHORTCUT_SHEET_TOGGLE_ID, keys: "shift+?", label: "My toggle", group: "Help" },
    ],
    "zh"
  );
  expect(replaced.map((e) => e.id)).toEqual(["search", "tone-sheet-toggle"]);
  expect(replaced[0]).toMatchObject({ keys: "mod+f", label: "Find" });
  expect(replaced[1]).toMatchObject({ label: "My toggle", group: "Help" });
  expect(resolveShortcutSheetEntries([], [], "zh").at(-1)).toMatchObject({
    label: "打开快捷键速查表",
    group: "系统",
  });

  // Filtering: case-insensitive over label, keys and group.
  const filtered = filterShortcutGroups(entries, "nav");
  expect(filtered.map((g) => g.group)).toEqual(["Navigation"]);
  expect(filtered[0]!.items.map((i) => i.id)).toEqual(["search", "chord"]);
  expect(filterShortcutGroups(entries, "MOD+[")).toEqual([
    { group: "View", items: [entries[3]] },
  ]);
  expect(filterShortcutGroups(entries, "zzz")).toEqual([]);
  expect(filterShortcutGroups(entries, "  ").map((g) => g.group)).toEqual([
    "Navigation",
    "Layout",
    "View",
    "General",
    "System",
  ]);

  // Look styles.
  const look = shortcutSheetLook();
  expect(rec(look.cardStyle)).toMatchObject({ width: 448, maxWidth: "100%" });
  expect(rec(shortcutSheetLook({ width: 400 }).cardStyle).width).toBe(400);
  expect(rec(look.bodyStyle)).toMatchObject({ flexDirection: "column", gap: 16, minWidth: 0 });
  expect(rec(look.listScrollStyle)).toMatchObject({ alignSelf: "stretch", maxHeight: 340 });
  expect(rec(shortcutSheetLook({ listMaxHeight: 200 }).listScrollStyle).maxHeight).toBe(200);
  expect(rec(look.listContentStyle)).toMatchObject({ flexDirection: "column", gap: 16, paddingEnd: 4 });
  expect(rec(look.groupStyle)).toMatchObject({ flexDirection: "column", gap: 6 });
  expect(rec(look.groupHeadingStyle)).toMatchObject({ fontSize: 13, fontWeight: 600, color: toneColor("tone-ink-muted") });
  expect(rec(look.rowsStyle)).toMatchObject({
    borderRadius: 16,
    backgroundColor: toneColor("tone-bg-subtle"),
    overflow: "hidden",
  });
  const row0 = rec(look.rowStyle(false));
  expect(row0).toMatchObject({
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  });
  expect(row0.borderTopWidth).toBeUndefined();
  const row1 = rec(look.rowStyle(true));
  expect(row1.borderTopWidth).toBe(1);
  expect(row1.borderTopColor).toBe(toneColor("tone-border-subtle"));
  expect(rec(look.rowLabelStyle)).toMatchObject({
    fontSize: 14,
    color: toneColor("tone-ink"),
    numberOfLines: 1,
  });
  expect(rec(look.tokensStyle)).toMatchObject({ flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 0 });
  expect(rec(look.thenStyle)).toMatchObject({ fontSize: 13, color: toneColor("tone-ink-muted"), paddingHorizontal: 2 });
  expect(rec(look.emptyStyle)).toMatchObject({ paddingVertical: 24, alignItems: "center", justifyContent: "center" });
  expect(rec(look.emptyTextStyle)).toMatchObject({ fontSize: 13, color: toneColor("tone-ink-muted"), textAlign: "center" });
});

test("ToneShortcutSheet renders the 448pt dialog, grouped keycap rows, filtering and empty state", async () => {
  const app = await open("./entries/shortcut-sheet.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("text:Shortcut sheet fixtures", { timeout: 3000 });
  expect(app.shows("id:ss-sheet-card")).toBe(false);

  // Open through the provider's registry state.
  await app.press("id:ss-open");
  await app.waitFor("id:ss-sheet-card", { timeout: 3000 });
  await app.wait(220);
  expect(app.texts("id:ss-provider-opens")).toEqual(["open"]);
  expect(app.texts("id:ss-sheet-open")).toEqual(["sheet-open"]);
  expect(app.texts("id:ss-sheet-title")).toEqual(["Keyboard Shortcuts"]);
  expect(app.accessibility("id:ss-sheet-close")!.label).toBe("Close");
  expect(app.accessibility("role:dialog")!.label).toBe("Keyboard Shortcuts");

  // Card geometry: 448pt max-w-md paper card, 22pt corners (ToneDialog lg override) or dialog md, hairline border.
  const card = app.layout("id:ss-sheet-card")!;
  expect(card).toMatchObject({ width: 448, height: 474 });
  const cardStyle = app.viewStyle("id:ss-sheet-card")!;
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderWidths).toEqual([1, 1, 1, 1]);
  expect(cardStyle.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(cardStyle.boxShadow!.length).toBeGreaterThanOrEqual(1);

  // Body: 16pt-gap column with search field then 340pt-capped scroll list.
  expect(app.layout("id:ss-sheet-body")).toMatchObject({ x: 247, y: 324, width: 406, height: 392 });
  expect(app.layout("id:ss-sheet-search")).toMatchObject({ width: 406, height: 36 });
  expect(app.accessibility("id:ss-sheet-search")!.label).toBe("Filter shortcuts...");
  expect(app.layout("id:ss-sheet-list")).toMatchObject({ x: 247, y: 376, width: 406, height: 340 });

  // Groups in registry order: Navigation (declared), Layout, Appearance, File, Help, Editing, View, General, System.
  expect(app.texts("id:ss-sheet-group-0-heading")).toEqual(["Navigation"]);
  expect(app.spanStyle("id:ss-sheet-group-0-heading >> text:Navigation >> nth=0")).toMatchObject({
    fontSize: 13,
    fontWeight: 600,
    color: "#4c4c52ff",
  });
  expect(app.layout("id:ss-sheet-group-0")).toMatchObject({ width: 402, height: 107 });
  const rowsStyle = app.viewStyle("id:ss-sheet-rows-0")!;
  expect(rowsStyle.backgroundColor).toBe("#fafafaff");
  expect(rowsStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  // Row 0: 12×8pt padding, 14pt ink label, 22pt ToneKbd caps (Ctrl + K) with 4pt gap.
  expect(app.layout("id:ss-sheet-row-search")).toMatchObject({ x: 247, y: 403, width: 402, height: 40 });
  expect(app.spanStyle("id:ss-sheet-row-search >> text:Quick search >> nth=0")).toMatchObject({
    fontSize: 14,
    color: "#09090bff",
  });
  expect(app.layout("id:ss-sheet-tokens-search")).toMatchObject({ x: 570, y: 412, width: 67, height: 22 });
  expect(app.layout("id:ss-sheet-token-search-0")).toMatchObject({ width: 41, height: 22 });
  expect(app.texts("id:ss-sheet-token-search-0")).toEqual(["Ctrl"]);
  expect(app.spanStyle("id:ss-sheet-token-search-0 >> text:Ctrl >> nth=0")).toMatchObject({ fontSize: 12, fontWeight: 500 });
  // Row 1 has a 1pt subtle top rule; chord row shows G then C with the "then" joiner.
  expect(app.viewStyle("id:ss-sheet-row-go-components")!.borderColors?.[0]).toBe("#09090b0e");
  expect(app.texts("id:ss-sheet-tokens-go-components")).toEqual(["GthenC"]);
  expect(app.texts("id:ss-sheet-token-go-components-0")).toEqual(["G"]);
  expect(app.texts("id:ss-sheet-token-go-components-2")).toEqual(["C"]);
  expect(app.shows("id:ss-sheet-token-go-components-1")).toBe(false);
  expect(app.spanStyle("id:ss-sheet-then-go-components-1 >> text:then >> nth=0")).toMatchObject({
    fontSize: 13,
    color: "#4c4c52ff",
  });
  // Disabled binding is hidden; extras default to General; system toggle appended last.
  expect(app.shows("id:ss-sheet-row-disabled-one")).toBe(false);
  const allRows = app.texts("id:ss-sheet-list")[0]!;
  for (const label of [
    "Quick search",
    "Go to components",
    "Toggle sidebar",
    "Cycle theme",
    "Save all",
    "Show help",
    "Inline edit",
    "Zen mode",
    "Open palette",
    "Toggle shortcuts sheet",
  ]) {
    expect(allRows).toContain(label);
  }
  expect(app.shows("id:ss-sheet-row-x-zen")).toBe(true);
  expect(app.shows("id:ss-sheet-row-x-palette")).toBe(true);
  expect(app.shows("id:ss-sheet-row-tone-sheet-toggle")).toBe(true);

  // Filter by label: only Layout remains.
  await app.type("id:ss-sheet-search", "sidebar");
  await app.waitUntil(() => app.texts("id:ss-sheet-list")[0] === "LayoutToggle sidebarCtrlB", { timeout: 2000 });
  expect(app.shows("id:ss-sheet-group-1")).toBe(false);
  // Filter by group name.
  await app.press("id:ss-sheet-search-clear");
  await app.waitUntil(() => app.shows("id:ss-sheet-group-0"), { timeout: 2000 });
  await app.type("id:ss-sheet-search", "nav");
  await app.waitUntil(() => app.texts("id:ss-sheet-list")[0]?.startsWith("Navigation") === true, { timeout: 2000 });
  expect(app.texts("id:ss-sheet-list")[0]).toBe("NavigationQuick searchCtrlKGo to componentsGthenC");
  // No match: centred muted empty state.
  await app.press("id:ss-sheet-search-clear");
  await app.type("id:ss-sheet-search", "zzz");
  await app.waitUntil(() => app.shows("id:ss-sheet-empty"), { timeout: 2000 });
  expect(app.texts("id:ss-sheet-empty")).toEqual(["No matching shortcuts"]);
  expect(app.spanStyle("id:ss-sheet-empty >> text:No matching shortcuts >> nth=0")).toMatchObject({
    fontSize: 13,
    color: "#4c4c52ff",
  });
  expect(app.layout("id:ss-sheet-empty")!.height).toBeGreaterThan(40);
  // Clear restores the groups; Escape closes through the provider state.
  await app.press("id:ss-sheet-search-clear");
  await app.waitUntil(() => app.shows("id:ss-sheet-group-0"), { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:ss-sheet-card"), { timeout: 2500 });
  expect(app.texts("id:ss-provider-opens")).toEqual(["open|close"]);
  expect(app.texts("id:ss-sheet-open")).toEqual(["sheet-closed"]);
  // The query resets on the next opening.
  await app.press("id:ss-open");
  await app.waitFor("id:ss-sheet-card", { timeout: 3000 });
  await app.wait(150);
  expect(app.shows("id:ss-sheet-group-0")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:ss-sheet-card"), { timeout: 2500 });
});

test("ToneShortcutSheet registers shortcuts with NSH keymap: single strokes, chords, input guard and default toggle", async () => {
  const app = await open("./entries/shortcut-sheet.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("text:Shortcut sheet fixtures", { timeout: 3000 });

  // Registry count delivered by useToneShortcutRegistry (8 bindings incl. the disabled one).
  await app.press("id:ss-sync");
  await app.waitUntil(() => app.texts("id:ss-count")[0] === "8", { timeout: 2000 });

  // Single stroke mod+k → Command on Apple / Control elsewhere: ctrl+k on Linux.
  await app.keyboard.press("ctrl+k");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "search", { timeout: 2000 });
  // Bare letter stroke.
  await app.keyboard.press("t");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "search|theme", { timeout: 2000 });
  // Disabled binding does nothing.
  await app.keyboard.press("ctrl+d");
  await app.wait(100);
  expect(app.texts("id:ss-log")[0]).toBe("search|theme");
  // Two-stroke chord within the window: g then c.
  await app.keyboard.press("g");
  await app.wait(80);
  await app.keyboard.press("c");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "search|theme|go-components", { timeout: 2000 });
  // A chord's first stroke expires after the 800ms window: g … wait … c does nothing.
  await app.keyboard.press("g");
  await app.wait(1000);
  await app.keyboard.press("c");
  await app.wait(120);
  expect(app.texts("id:ss-log")[0]).toBe("search|theme|go-components");
  // mod+shift+s (Ctrl+Shift+S on Linux).
  await app.keyboard.press("ctrl+shift+s");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "search|theme|go-components|save-all", { timeout: 2000 });

  // `?` (shift+/) toggles the sheet even though a registered binding shares shift+?.
  await app.keyboard.press("shift+/");
  await app.waitFor("id:ss-sheet-card", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:ss-provider-opens")).toEqual(["open"]);
  await app.keyboard.press("shift+/");
  await app.waitUntil(() => !app.shows("id:ss-sheet-card"), { timeout: 2500 });
  expect(app.texts("id:ss-provider-opens")).toEqual(["open|close"]);
  // mod+/ (Ctrl+/ on Linux) toggles too.
  await app.keyboard.press("ctrl+/");
  await app.waitFor("id:ss-sheet-card", { timeout: 3000 });
  await app.wait(150);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:ss-sheet-card"), { timeout: 2500 });
  expect(app.texts("id:ss-provider-opens")).toEqual(["open|close|open|close"]);

  // Inside a text input: bare letters type, mod+k stays with the input, allowInInput mod+e fires.
  await app.type("id:ss-input", "t");
  await app.wait(120);
  expect(app.value("id:ss-input")).toBe("t");
  await app.keyboard.press("ctrl+k");
  await app.wait(120);
  expect(app.texts("id:ss-log")[0]).toBe("search|theme|go-components|save-all");
  await app.keyboard.press("ctrl+e");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "search|theme|go-components|save-all|in-input", {
    timeout: 2000,
  });
});

test("ToneShortcutSheet zh copy, custom options, isMac tokens, standalone mode and dark tokens", async () => {
  const app = await open("./entries/shortcut-sheet.tsx", {
    colorScheme: "light",
    width: 900,
    height: 1000,
    platform: "linux",
  });
  await app.waitFor("text:Shortcut sheet fixtures", { timeout: 3000 });

  // Chinese locale: title, placeholder, groups, "then" joiner and system toggle entry.
  await app.press("id:ss-locale");
  await app.wait(150);
  await app.press("id:ss-open");
  await app.waitFor("id:ss-sheet-card", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:ss-sheet-title")).toEqual(["键盘快捷键"]);
  expect(app.accessibility("id:ss-sheet-close")!.label).toBe("关闭");
  expect(app.accessibility("id:ss-sheet-search")!.label).toBe("搜索快捷键或动作...");
  expect(app.texts("id:ss-sheet-tokens-go-components")).toEqual(["G后C"]);
  expect(app.spanStyle("id:ss-sheet-then-go-components-1 >> text:后 >> nth=0")).toMatchObject({
    fontSize: 13,
    color: "#4c4c52ff",
  });
  expect(app.texts("id:ss-sheet-rows-4")).toEqual(["Show helpShift?"]);
  expect(app.texts("id:ss-sheet-rows-5")).toEqual(["Inline editCtrlE"]);
  expect(app.texts("id:ss-sheet-group-6-heading")).toEqual(["View"]);
  expect(app.texts("id:ss-sheet-rows-7")).toEqual(["Open paletteCtrlP"]);
  expect(app.texts("id:ss-sheet-rows-8")).toEqual(["打开快捷键速查表Shift?"]);
  expect(app.texts("id:ss-sheet-group-7-heading")).toEqual(["通用"]);
  expect(app.texts("id:ss-sheet-group-8-heading")).toEqual(["系统"]);
  await app.type("id:ss-sheet-search", "zzz");
  await app.waitUntil(() => app.shows("id:ss-sheet-empty"), { timeout: 2000 });
  expect(app.texts("id:ss-sheet-empty")).toEqual(["未找到匹配的快捷键"]);
  await app.press("id:ss-sheet-search-clear");
  await app.wait(120);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:ss-sheet-card"), { timeout: 2500 });

  // Custom sheet options: 400pt card, 200pt list cap, custom title / placeholder / empty / close labels, isMac tokens.
  await app.press("id:ss-mac-btn");
  await app.waitFor("id:ss-mac-card", { timeout: 3000 });
  await app.wait(200);
  expect(app.layout("id:ss-mac-card")).toMatchObject({ width: 400 });
  expect(app.layout("id:ss-mac-list")).toMatchObject({ width: 358, height: 200 });
  expect(app.texts("id:ss-mac-title")).toEqual(["Mac shortcuts"]);
  expect(app.accessibility("id:ss-mac-close")!.label).toBe("Dismiss");
  expect(app.texts("id:ss-mac-token-search-0")).toEqual(["⌘"]);
  expect(app.texts("id:ss-mac-tokens-search")).toEqual(["⌘K"]);
  expect(app.texts("id:ss-mac-token-save-all-1")).toEqual(["⇧"]);
  expect(app.texts("id:ss-mac-token-sidebar-0")).toEqual(["⌘"]);
  expect(app.texts("id:ss-mac-tokens-go-components")).toEqual(["G后C"]);
  // Chinese passes through even with isMac.
  expect(app.texts("id:ss-mac-rows-8")).toEqual(["打开快捷键速查表⇧?"]);
  expect(app.accessibility("id:ss-mac-search")!.label).toBe("Find a shortcut");
  await app.type("id:ss-mac-search", "zzz");
  await app.waitUntil(() => app.shows("id:ss-mac-empty"), { timeout: 2000 });
  expect(app.texts("id:ss-mac-empty")).toEqual(["Nothing matched"]);
  // Backdrop press closes the controlled sheet via onClose.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:ss-mac-card"), { timeout: 2500 });

  // Standalone without a provider: extras + system toggle (English default), controlled open/close.
  await app.press("id:ss-standalone-btn");
  await app.waitFor("id:ss-standalone-card", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:ss-standalone-title")).toEqual(["Keyboard Shortcuts"]);
  expect(app.texts("id:ss-standalone-rows-0")).toEqual(["Command paletteCtrlShiftP"]);
  expect(app.texts("id:ss-standalone-rows-1")).toEqual(["Toggle shortcuts sheetShift?"]);
  expect(app.texts("id:ss-standalone-group-0-heading")).toEqual(["General"]);
  expect(app.texts("id:ss-standalone-group-1-heading")).toEqual(["System"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:ss-standalone-card"), { timeout: 2500 });

  // Dark tokens: popover card, subtle rows list, ink labels, muted group headings and keycaps.
  await app.press("id:ss-scheme");
  await app.wait(150);
  await app.press("id:ss-open");
  await app.waitFor("id:ss-sheet-card", { timeout: 3000 });
  await app.wait(200);
  expect(app.viewStyle("id:ss-sheet-card")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:ss-sheet-card")!.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:ss-sheet-row-search")?.borderColors ?? null).toBeNull();
  expect(app.viewStyle("id:ss-sheet-row-search")?.borderWidths?.some((w: number) => w > 0) ?? false).toBe(false);
  const darkRows = app.viewStyle("id:ss-sheet-rows-0")!;
  expect(darkRows.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:ss-sheet-row-search >> text:Quick search >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:ss-sheet-group-0-heading >> text:Navigation >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:ss-sheet-then-go-components-1 >> text:后 >> nth=0")!.color).toBe("#b4b4baff");
  const capStyle = app.viewStyle("id:ss-sheet-token-search-0-cap-0")!;
  expect(capStyle.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("id:ss-sheet-token-search-0-cap-0 >> text:Ctrl >> nth=0")!.color).toBe("#d4d4d8ff");
});
