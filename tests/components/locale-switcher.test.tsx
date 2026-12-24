import { expect, open, test } from "nsh/test";

async function boot() {
  const app = await open("./entries/locale-switcher.tsx", {
    colorScheme: "light",
    width: 900,
    height: 2400,
    platform: "linux",
  });
  await app.waitFor("text:locale fixture ready", { timeout: 3000 });
  return app;
}

async function pressDisabled(app: Awaited<ReturnType<typeof boot>>, selector: string): Promise<string> {
  try {
    await app.press(selector);
    return "pressed";
  } catch (e) {
    return String((e as { code?: string }).code ?? e);
  }
}

test("ToneLocaleSwitcher renders outline, ghost, icon, glyph, segmented and inline forms in light", async () => {
  const app = await boot();
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:en-US");

  // Outline trigger: 32pt raised paper button with native endonym and localized reader name.
  const outline = app.layout("id:ls-outline-trigger")!;
  expect(outline.height).toBe(32);
  const outlineStyle = app.viewStyle("id:ls-outline-trigger")!;
  expect(outlineStyle.backgroundColor).toBe("#ffffffff");
  expect(outlineStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(outlineStyle.cornerRadii?.[0]).toBe(10);
  expect(outlineStyle.boxShadow?.[0]).toMatchObject({ y: 1, blur: 2, color: "#09090b0a" });
  expect(app.accessibility("id:ls-outline-trigger")!.role).toBe("button");
  expect(app.accessibility("id:ls-outline-trigger")!.label).toBe("Language: 简体中文");
  expect(app.accessibility("id:ls-outline-trigger")!.expanded).toBe(false);
  expect(app.texts("id:ls-outline-trigger-label")).toEqual(["简体中文"]);

  // Ghost trigger: short code, transparent host, no chevron by default.
  expect(app.texts("id:ls-ghost-menu-trigger-label")).toEqual(["EN"]);
  expect(app.viewStyle("id:ls-ghost-menu-trigger")!.backgroundColor).toBeUndefined();
  expect(app.layout("id:ls-ghost-menu-trigger")!.height).toBe(32);
  expect(app.accessibility("id:ls-ghost-menu-trigger")!.label).toBe("Language: English");

  // Icon trigger: 32×32 square with no visible label.
  const iconBox = app.layout("id:ls-icon-trigger")!;
  expect(iconBox.width).toBe(32);
  expect(iconBox.height).toBe(32);
  expect(app.shows("id:ls-icon-trigger-label")).toBe(false);
  expect(app.accessibility("id:ls-icon-trigger")!.label).toBe("Language: 日本語");

  // Glyph trigger: raised square keycap button showing the active script glyph.
  const glyphBox = app.layout("id:ls-glyph-trigger")!;
  expect(glyphBox.width).toBe(32);
  expect(glyphBox.height).toBe(32);
  expect(app.texts("id:ls-glyph-trigger-label")).toEqual(["简"]);
  expect(app.viewStyle("id:ls-glyph-trigger")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ls-glyph-trigger")!.borderColors?.[0]).toBe("#e8e8ebff");

  // Size md + triggerDisplay override + forced chevron.
  expect(app.layout("id:ls-md-trigger")!.height).toBe(36);
  expect(app.texts("id:ls-md-trigger-label")).toEqual(["FR"]);
  expect(app.accessibility("id:ls-md-trigger")!.label).toBe("Language: Français");
  expect(app.accessibility("id:ls-custom-icon-trigger")!.label).toBe("Language: English");

  // Segmented pills: quiet trough, short labels for >3 locales, active paper pill, overflow chevron.
  const segRoot = app.viewStyle("id:ls-seg")!;
  expect(segRoot.backgroundColor).toBe("#fafafaff");
  expect(segRoot.borderColors?.[0]).toBe("#e8e8ebff");
  expect(segRoot.cornerRadii?.[0]).toBe(10);
  expect(app.accessibility("id:ls-seg")!.role).toBe("radiogroup");
  expect(app.accessibility("id:ls-seg")!.label).toBe("Language: English");
  expect(app.accessibility("id:ls-seg-option-en")!.checked).toBe("true");
  expect(app.accessibility("id:ls-seg-option-zh")!.checked).toBe("false");
  expect(app.texts("id:ls-seg-option-en-label")).toEqual(["EN"]);
  expect(app.texts("id:ls-seg-option-zh-label")).toEqual(["中"]);
  expect(app.shows("id:ls-seg-option-ja")).toBe(false);
  expect(app.accessibility("id:ls-seg-more")!.role).toBe("button");
  expect(app.accessibility("id:ls-seg-more")!.label).toBe("More languages");
  expect(app.layout("id:ls-seg-option-en")!.height).toBe(28);
  expect(app.spanStyle("id:ls-seg-option-en-label >> text:EN >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:ls-seg-option-zh-label >> text:中 >> nth=0")!.color).toBe("#505056ff");
  // Three locales show full names when triggerDisplay resolves to name.
  expect(app.texts("id:ls-seg-3-option-en-label")).toEqual(["English"]);
  expect(app.texts("id:ls-seg-3-option-zh-label")).toEqual(["简体中文"]);
  expect(app.shows("id:ls-seg-3-more")).toBe(true);

  // Inline grid: 2 columns default, compact 40pt tiles, selected paper tile with dot mark.
  expect(app.layout("id:ls-inline")!.width).toBe(420);
  const tEn = app.layout("id:ls-inline-option-en")!;
  const tZh = app.layout("id:ls-inline-option-zh")!;
  const tTw = app.layout("id:ls-inline-option-zh-tw")!;
  expect(tEn.y).toBe(tZh.y);
  expect(tTw.y).toBeGreaterThan(tEn.y);
  expect(tZh.x).toBeGreaterThan(tEn.x);
  expect(Math.abs(tEn.width - tZh.width)).toBeLessThan(1.5);
  expect(tEn.height).toBeGreaterThanOrEqual(40);
  const enTile = app.viewStyle("id:ls-inline-option-en")!;
  expect(enTile.backgroundColor).toBe("#ffffffff");
  expect(enTile.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(enTile.boxShadow?.[0]).toMatchObject({ y: 1, blur: 2, color: "#09090b0a" });
  expect(app.accessibility("id:ls-inline-option-en")!.checked).toBe("true");
  expect(app.accessibility("id:ls-inline-option-zh")!.checked).toBe("false");
  expect(app.viewStyle("id:ls-inline-option-zh")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:ls-inline-option-zh")!.borderColors?.[0]).toBe("#00000000");
  expect(app.texts("id:ls-inline-option-en-label")).toEqual(["English"]);
  expect(app.shows("id:ls-inline-option-en-mark")).toBe(true);
  expect(app.shows("id:ls-inline-option-zh-mark")).toBe(false);

  // Custom inline: explicit 3 columns, no glyphs (check mark instead of dot), subtitles, RTL label.
  const enBox = app.layout("id:ls-inline-3-option-en")!;
  const zhBox = app.layout("id:ls-inline-3-option-zh")!;
  const jaBox = app.layout("id:ls-inline-3-option-ja")!;
  const arBox = app.layout("id:ls-inline-3-option-ar")!;
  // Locale order is en, zh, ja, ar: three columns put en/zh/ja on row one, ar on row two.
  expect(zhBox.y).toBe(enBox.y);
  expect(jaBox.y).toBe(enBox.y);
  expect(jaBox.x).toBeGreaterThan(zhBox.x);
  expect(arBox.y).toBeGreaterThan(enBox.y);
  expect(arBox.x).toBe(enBox.x);
  expect(app.accessibility("id:ls-inline-3-option-ar")!.checked).toBe("true");
  expect(app.texts("id:ls-inline-3-option-ar-label")).toEqual(["العربية"]);
  expect(app.texts("id:ls-inline-3-option-ar")[0]).toContain("Arabic");
  expect(app.shows("id:ls-inline-3-option-ar-mark")).toBe(false);

  // Disabled root: 45% opacity, reader disabled, refuses presses.
  expect(app.accessibility("id:ls-disabled-trigger")!.disabled).toBe(true);
  expect(Math.round((app.viewStyle("id:ls-disabled-trigger")!.opacity ?? 1) * 100)).toBe(45);
  expect(await pressDisabled(app, "id:ls-disabled-trigger")).toBe("ERR_NSH_TEST_DISABLED");
});

test("ToneLocaleSwitcher dialog presentation switches locale and updates NSH i18n", async () => {
  const app = await boot();

  await app.press("id:ls-outline-trigger");
  await app.waitFor("role:dialog[Language]", { timeout: 2000 });
  expect(app.shows("id:ls-outline-search")).toBe(false);
  const group = app.accessibility("role:dialog[Language] >> role:radiogroup");
  expect(group?.label).toBe("Language: 简体中文");
  expect(app.accessibility("id:ls-outline-option-zh")!.checked).toBe("true");
  expect(app.accessibility("id:ls-outline-option-en")!.checked).toBe("false");
  expect(app.shows("id:ls-outline-option-zh-mark")).toBe(true);
  expect(app.shows("id:ls-outline-option-en-mark")).toBe(false);
  expect(app.viewStyle("id:ls-outline-option-zh")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ls-outline-option-zh")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:ls-outline-option-en")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:ls-outline-option-en")!.borderColors?.[0]).toBe("#00000000");

  await app.press("id:ls-outline-option-ja");
  await app.waitUntil(() => app.shows("role:dialog[Language]") === false, { timeout: 2000 });
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:ja");
  expect(app.texts("id:outline-log")[0]).toBe("Outline none > ja");
  expect(app.texts("id:ls-outline-trigger-label")).toEqual(["日本語"]);
  expect(app.accessibility("id:ls-outline-trigger")!.label).toBe("Language: 日本語");

  // Reopen: Japanese is checked with the dot mark.
  await app.press("id:ls-outline-trigger");
  await app.waitFor("role:dialog[Language]", { timeout: 2000 });
  expect(app.accessibility("id:ls-outline-option-ja")!.checked).toBe("true");
  expect(app.shows("id:ls-outline-option-ja-mark")).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("role:dialog[Language]") === false, { timeout: 2000 });

  // Chinese chrome copy: title 语言, reader 语言：English, search filters and shows empty state.
  expect(app.accessibility("id:ls-outline-zh-trigger")!.label).toBe("语言：English");
  await app.press("id:ls-outline-zh-trigger");
  await app.waitFor("role:dialog[语言]", { timeout: 2000 });
  expect(app.accessibility("role:dialog[语言] >> role:radiogroup")?.label).toBe("语言：English");
  await app.type("id:ls-outline-zh-search", "jap");
  await app.waitUntil(() => app.shows("id:ls-outline-zh-option-ja") === true, { timeout: 2000 });
  expect(app.shows("id:ls-outline-zh-option-en")).toBe(false);
  expect(app.shows("id:ls-outline-zh-option-zh")).toBe(false);
  await app.clear("id:ls-outline-zh-search");
  await app.type("id:ls-outline-zh-search", "zzzz");
  await app.waitFor("text:无匹配语言", { timeout: 2000 });
  expect(app.shows("id:ls-outline-zh-option-ja")).toBe(false);
  await app.press("id:ls-outline-zh-dialog-close");
  await app.waitUntil(() => app.shows("role:dialog[语言]") === false, { timeout: 2000 });

  // Disabled option: refused press, grid arrows skip it.
  await app.press("id:ls-disabled-opt-trigger");
  await app.waitFor("role:dialog[Language]", { timeout: 2000 });
  expect(app.accessibility("id:ls-disabled-opt-option-fr")!.disabled).toBe(true);
  expect(await pressDisabled(app, "id:ls-disabled-opt-option-fr")).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:ls-disabled-opt-option-zh");
  await app.waitUntil(() => app.shows("role:dialog[Language]") === false, { timeout: 2000 });
  // Selecting zh called setLocale("zh"), so the chrome copy now opens in Chinese.
  await app.press("id:ls-disabled-opt-trigger");
  await app.waitFor("role:dialog[语言]", { timeout: 2000 });
  expect(app.accessibility("id:ls-disabled-opt-option-zh")!.checked).toBe("true");
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:zh");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("role:dialog[语言]") === false, { timeout: 2000 });
});

test("ToneLocaleSwitcher popover presentation, search, subtitles and controlled open", async () => {
  const app = await boot();

  await app.press("id:ls-glyph-trigger");
  await app.waitFor("id:ls-glyph-panel", { timeout: 2000 });
  expect(app.accessibility("id:ls-glyph-panel")?.role).not.toBe("dialog");
  expect(app.shows("id:ls-glyph-search")).toBe(true);
  expect(app.accessibility("id:ls-glyph-option-zh")!.checked).toBe("true");
  // Subtitle is rendered when showSubtitle is on.
  expect(app.texts("id:ls-glyph-option-de")[0]).toContain("Deutsch");
  expect(app.texts("id:ls-glyph-option-de")[0]).toContain("German");

  await app.type("id:ls-glyph-search", "deut");
  await app.waitUntil(() => app.shows("id:ls-glyph-option-de") === true, { timeout: 2000 });
  expect(app.shows("id:ls-glyph-option-en")).toBe(false);
  expect(app.shows("id:ls-glyph-option-zh")).toBe(false);
  await app.press("id:ls-glyph-option-de");
  await app.waitUntil(() => app.shows("id:ls-glyph-panel") === false, { timeout: 2000 });
  expect(app.texts("id:glyph-log")[0]).toBe("Glyph none > de");
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:de");
  expect(app.texts("id:ls-glyph-trigger-label")).toEqual(["ß"]);
  expect(app.accessibility("id:ls-glyph-trigger")!.label).toBe("Language: Deutsch");

  // Escape closes the anchored popover.
  await app.press("id:ls-glyph-trigger");
  await app.waitFor("id:ls-glyph-panel", { timeout: 2000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:ls-glyph-panel") === false, { timeout: 2000 });

  // Controlled value via popover.
  expect(app.texts("id:ls-controlled-trigger-label")).toEqual(["English"]);
  await app.press("id:ls-controlled-trigger");
  await app.waitFor("id:ls-controlled-panel", { timeout: 2000 });
  await app.press("id:ls-controlled-option-fr");
  await app.waitUntil(() => app.texts("id:ls-controlled-trigger-label")[0] === "Français", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:ls-controlled-panel") === false, { timeout: 2000 });
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:fr");

  // Controlled open state reports changes.
  expect(app.texts("id:open-log")[0]).toBe("Open none");
  await app.press("id:ls-ctrl-open-trigger");
  await app.waitUntil(() => app.shows("id:ls-ctrl-open-panel") === true, { timeout: 2000 });
  expect(app.texts("id:open-log")[0]).toBe("Open open");
  expect(app.accessibility("id:ls-ctrl-open-trigger")!.expanded).toBe(true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:ls-ctrl-open-panel") === false, { timeout: 2000 });
  expect(app.texts("id:open-log")[0]).toBe("Open close");
  expect(app.accessibility("id:ls-ctrl-open-trigger")!.expanded).toBe(false);
});

test("ToneLocaleSwitcher menu presentation and inline grid keyboard navigation", async () => {
  const app = await boot();

  // Compact single-column menu with menuitemradio rows.
  await app.press("id:ls-ghost-menu-trigger");
  await app.waitFor("role:menuitemradio[한국어]", { timeout: 2000 });
  expect(app.count("role:menuitemradio")).toBe(10);
  await app.press("role:menuitemradio[한국어]");
  await app.waitUntil(() => app.shows("role:menuitemradio[한국어]") === false, { timeout: 2000 });
  expect(app.texts("id:ghost-log")[0]).toBe("Ghost none > ko");
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:ko");
  expect(app.texts("id:ls-ghost-menu-trigger-label")).toEqual(["KO"]);

  // Searchable menu filters its rows.
  await app.press("id:ls-menu-search-trigger");
  await app.waitFor("id:ls-menu-search-search", { timeout: 2000 });
  await app.type("id:ls-menu-search-search", "deut");
  await app.waitUntil(() => app.count("role:menuitemradio") === 1, { timeout: 2000 });
  expect(app.shows("role:menuitemradio[Deutsch]")).toBe(true);
  await app.press("role:menuitemradio[Deutsch]");
  await app.waitUntil(() => app.shows("id:ls-menu-search-search") === false, { timeout: 2000 });
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:de");

  // Inline grid: click selects; arrows move focus without selecting; Space selects the focused tile.
  expect(app.texts("id:inline-log")[0]).toBe("Inline none");
  await app.press("id:ls-inline-option-fr");
  await app.waitUntil(() => app.texts("id:inline-log")[0] === "Inline none > fr", { timeout: 2000 });
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:fr");
  expect(app.accessibility("id:ls-inline-option-fr")!.checked).toBe("true");
  await app.keyboard.press("right");
  await app.waitUntil(
    () => (app.viewStyle("id:ls-inline-option-de")!.boxShadow?.length ?? 0) === 3,
    { timeout: 2000 }
  );
  expect(app.accessibility("id:ls-inline-option-de")!.checked).toBe("false");
  await app.keyboard.press("down");
  await app.waitUntil(
    () => (app.viewStyle("id:ls-inline-option-pt")!.boxShadow?.length ?? 0) === 3,
    { timeout: 2000 }
  );
  await app.keyboard.press("home");
  await app.waitUntil(
    () => (app.viewStyle("id:ls-inline-option-en")!.boxShadow?.length ?? 0) === 3,
    { timeout: 2000 }
  );
  await app.keyboard.press("end");
  await app.waitUntil(
    () => (app.viewStyle("id:ls-inline-option-ar")!.boxShadow?.length ?? 0) === 3,
    { timeout: 3000 }
  );
  await app.keyboard.press("space");
  await app.waitUntil(() => app.texts("id:inline-log")[0] === "Inline none > fr > ar", { timeout: 2000 });
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:ar");
  expect(app.accessibility("id:ls-inline-option-ar")!.checked).toBe("true");

  // Arrow keys skip a disabled tile in another inline grid.
  await app.press("id:ls-inline-disabled-option-zh");
  await app.waitUntil(() => app.accessibility("id:ls-inline-disabled-option-zh")?.checked === "true", {
    timeout: 2000,
  });
  await app.keyboard.press("right");
  await app.waitUntil(
    () => (app.viewStyle("id:ls-inline-disabled-option-ja")!.boxShadow?.length ?? 0) === 3,
    { timeout: 2000 }
  );
  expect(app.accessibility("id:ls-inline-disabled-option-fr")!.disabled).toBe(true);
  expect(app.accessibility("id:ls-inline-disabled-option-ja")!.checked).toBe("false");
});

test("ToneLocaleSwitcher segmented direct switch, keyboard roving and overflow popover", async () => {
  const app = await boot();

  await app.press("id:ls-seg-option-zh");
  await app.waitUntil(() => app.texts("id:seg-log")[0] === "Seg none > zh", { timeout: 2000 });
  expect(app.accessibility("id:ls-seg-option-zh")!.checked).toBe("true");
  expect(app.accessibility("id:ls-seg-option-en")!.checked).toBe("false");
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:zh");
  expect(app.spanStyle("id:ls-seg-option-zh-label >> text:中 >> nth=0")!.color).toBe("#09090bff");

  // Roving arrows/Home/End select and focus within visible pills.
  await app.keyboard.press("right");
  await app.waitUntil(() => app.texts("id:seg-log")[0] === "Seg none > zh > en", { timeout: 2000 });
  await app.keyboard.press("left");
  await app.waitUntil(() => app.texts("id:seg-log")[0] === "Seg none > zh > en > zh", { timeout: 2000 });
  await app.keyboard.press("home");
  await app.waitUntil(() => app.texts("id:seg-log")[0] === "Seg none > zh > en > zh > en", { timeout: 2000 });
  await app.keyboard.press("end");

  // Overflow popover lists the locales not shown as pills; picking one swaps it into the row.
  await app.press("id:ls-seg-more");
  await app.waitFor("id:ls-seg-panel", { timeout: 2000 });
  expect(app.shows("id:ls-seg-option-ja")).toBe(true);
  expect(app.shows("id:ls-seg-option-ko")).toBe(true);
  expect(app.count("id:ls-seg-option-en")).toBe(1);
  await app.press("id:ls-seg-option-ja");
  await app.waitUntil(() => app.shows("id:ls-seg-option-ja") === true && app.shows("id:ls-seg-panel") === false, {
    timeout: 2000,
  });
  await app.waitUntil(() => app.texts("id:seg-log")[0] === "Seg none > zh > en > zh > en > zh > ja", { timeout: 2000 });
  expect(app.accessibility("id:ls-seg-option-ja")!.checked).toBe("true");
  expect(app.shows("id:ls-seg-option-zh")).toBe(false);
  expect(app.texts("id:ls-seg-option-ja-label")).toEqual(["JA"]);
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:ja");

  // Three-locale segmented row shows full names and puts the third locale in overflow.
  expect(app.accessibility("id:ls-seg-3")!.label).toBe("Language: English");
  await app.press("id:ls-seg-3-more");
  await app.waitFor("id:ls-seg-3-panel", { timeout: 2000 });
  expect(app.texts("id:ls-seg-3-option-zh-tw-label")).toEqual(["繁體中文"]);
  await app.press("id:ls-seg-3-option-zh-tw");
  await app.waitUntil(() => app.accessibility("id:ls-seg-3-option-zh-tw")?.checked === "true", { timeout: 2000 });
  expect(app.texts("id:ls-seg-3-option-zh-tw-label")).toEqual(["繁體中文"]);
});

test("ToneLocaleSwitcher narrow mobile sheet, syncLocale opt-out and dark tokens", async () => {
  const narrow = await open("./entries/locale-switcher-narrow.tsx", {
    colorScheme: "light",
    width: 430,
    height: 700,
    platform: "linux",
  });
  await narrow.waitFor("text:narrow locale fixture", { timeout: 3000 });
  await narrow.press("id:ls-mobile-trigger");
  await narrow.waitFor("role:dialog[Language]", { timeout: 3000 });
  expect(narrow.shows("id:ls-mobile-sheet-title")).toBe(true);
  await narrow.press("id:ls-mobile-option-zh");
  await narrow.waitUntil(() => narrow.shows("role:dialog[Language]") === false, { timeout: 2000 });
  expect(narrow.texts("id:ls-mobile-trigger-label")).toEqual(["简体中文"]);

  const app = await boot();
  // syncLocale={false}: selection updates the trigger and callback without changing NSH locale.
  await app.press("id:ls-sync-off-trigger");
  await app.waitFor("role:dialog[Language]", { timeout: 2000 });
  await app.press("id:ls-sync-off-option-ja");
  await app.waitUntil(() => app.texts("id:sync-log")[0] === "Sync none > ja", { timeout: 2000 });
  expect(app.texts("id:ls-sync-off-trigger-label")).toEqual(["日本語"]);
  expect(app.texts("id:i18n-locale")[0]).toBe("i18n:en-US");

  // Dark scheme tokens.
  await app.press("id:toggle-scheme");
  await app.wait(140);
  expect(app.viewStyle("id:root")!.backgroundColor).toBe("#0a0a0bff");
  expect(app.viewStyle("id:ls-outline-trigger")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:ls-outline-trigger")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.spanStyle("id:ls-outline-trigger-label >> text:简体中文 >> nth=0")!.color).toBe("#fafafaff");
  expect(app.viewStyle("id:ls-seg")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:ls-seg")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:ls-inline-option-en")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:ls-inline-option-en")!.borderColors?.[0]).toBe("#3f3f44ff");
  expect(app.spanStyle("id:ls-inline-option-zh-label >> text:简体中文 >> nth=0")!.color).toBe("#d4d4d8ff");
  await app.press("id:ls-glyph-trigger");
  await app.waitFor("id:ls-glyph-panel", { timeout: 2000 });
  expect(app.viewStyle("id:ls-glyph-panel")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:ls-glyph-panel")!.borderColors?.[0]).toBe("#262629ff");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:ls-glyph-panel") === false, { timeout: 2000 });

  // Back to light restores tokens live.
  await app.press("id:toggle-scheme");
  await app.wait(140);
  expect(app.viewStyle("id:root")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ls-outline-trigger")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:ls-inline-option-en")!.backgroundColor).toBe("#ffffffff");
});
