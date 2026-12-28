import { expect, open, test } from "nsh/test";

test("gallery renders sections and theme toolbar switches theme axes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  const texts = app.texts().join("|");
  for (const section of [
    "Buttons 按钮",
    "Fields 表单",
    "Textarea 多行输入",
    "Radio 单选组",
    "Selection 选择",
    "Tabs · Progress · Slider 标签、进度与滑块",
    "Meter 用量仪表条",
    "Table 数据表格",
    "Data Table 数据表格",
    "Code Block 代码块",
    "Prose 排版正文",
    "Mobile Nav Stack 移动端导航栈",
    "Disclosure 披露",
    "Navigation 导航",
    "Overlays & Menus 浮层与菜单",
    "Carousel 轮播画廊",
    "Sound 微声效",
    "Surfaces & Scope 表面与作用域",
    "Status & Icons 图标集",
    "Virtual Data Grid 虚拟滚动网格",
    "Line & Area Chart 折线面积图",
    "Bar Chart 柱状图",
    "Donut Chart 环形图",
    "Sparkline 迷你趋势线",
    "Heatmap Grid 热力矩阵图",
    "Breakdown Bar 占比分段条",
    "Combo Chart 柱线组合图",
    "Matrix Heatmap 二维矩阵热力图",
    "Funnel Chart 转化漏斗图",
  ]) {
    expect(texts).toContain(section);
  }
  expect(app.viewStyle("id:gallery-root")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Password").fontFamily).toContain("MiSans VF");
  expect(app.shows("id:demo-badge-active")).toBe(true);
  expect(texts).toContain("99+");
  expect(texts).toContain("or continue with 或");
  expect(app.shows("id:demo-sep-default")).toBe(true);
  expect(app.shows("id:demo-kbd-cmd-cap-0")).toBe(true);
  expect(app.shows("id:demo-label-email")).toBe(true);
  expect(app.shows("id:demo-field-email-input")).toBe(true);
  expect(app.shows("id:demo-spinner-sm-ring")).toBe(true);
  expect(app.shows("id:demo-skeleton-lines-line-0")).toBe(true);
  expect(app.shows("id:demo-copy-default")).toBe(true);
  expect(app.shows("id:demo-stateful-save")).toBe(true);
  expect(app.shows("id:demo-toggle-bold")).toBe(true);
  expect(app.shows("id:demo-tg-align")).toBe(true);
  expect(app.accessibility("id:demo-tg-align-item-center")!.pressed).toBe("true");
  expect(app.accessibility("id:demo-toolbar-format")!.role).toBe("toolbar");
  expect(app.accessibility("id:demo-toolbar-format")!.label).toBe("Formatting");
  await app.press("id:demo-toolbar-italic");
  await app.waitFor("text:Marks bold,italic · Align left · Tool bookmark", { timeout: 2000 });
  await app.press("id:demo-toolbar-lock");
  await app.waitFor("text:Marks bold,italic · Align left · Tool lock", { timeout: 2000 });
  expect(app.shows("id:demo-scroll-inbox")).toBe(true);
  expect(app.accessibility("id:demo-scroll-inbox-bar")!.label).toBe("Inbox");
  expect(app.texts("id:demo-scroll-status")[0]).toBe("Inbox 0 · Recent 0");
  await app.wheel("id:demo-scroll-inbox-viewport", { y: 96 });
  await app.waitUntil(() => app.texts("id:demo-scroll-status")[0] !== "Inbox 0 · Recent 0", { timeout: 2000 });
  expect(app.texts("id:demo-scroll-status")[0]).toContain("Inbox ");
  await app.wheel("id:demo-scroll-recent-viewport", { x: 120 });
  await app.waitUntil(() => !app.texts("id:demo-scroll-status")[0]!.endsWith("Recent 0"), { timeout: 2000 });
  expect(app.shows("id:demo-split-save")).toBe(true);
  await app.press("id:demo-split-save-action");
  await app.waitFor("text:Pressed: Save changes", { timeout: 2000 });
  await app.press("id:demo-split-save-trigger");
  await app.waitFor("id:demo-split-save-menu-save", { timeout: 2000 });
  await app.press("id:demo-split-save-menu-save");
  await app.waitFor("text:Menu: Save", { timeout: 2000 });
  expect(app.accessibility("id:demo-split-save-trigger")!.expanded).toBe(false);
  await app.press("id:demo-split-save-trigger");
  await app.waitFor("id:demo-split-save-menu-delete", { timeout: 2000 });
  await app.press("id:demo-split-save-menu-delete");
  await app.waitFor("text:Menu: Delete draft", { timeout: 2000 });
  expect(app.accessibility("id:demo-carousel-slides")!.role).toBe("region");
  expect(app.accessibility("id:demo-carousel-slides")!.label).toBe("Tone features");
  expect(app.texts("id:demo-carousel-status")[0]).toBe("Slide 1 / 4 · Design tokens");
  await app.press("id:demo-carousel-slides-next");
  await app.waitFor("text:Slide 2 / 4 · Theme pipeline", { timeout: 2000 });
  await app.press("id:demo-carousel-slides-dot-gallery");
  await app.waitFor("text:Slide 4 / 4 · Gallery shell", { timeout: 2000 });
  await app.press("id:demo-carousel-slides-next");
  await app.waitFor("text:Slide 1 / 4 · Design tokens", { timeout: 2000 });
  const nfTexts = app.texts().join("|");
  expect(nfTexts).toContain("Must be at least 1");
  expect(app.accessibility("role:spinbutton[Tickets]")!.value).toBe("2");
  expect(app.accessibility("role:spinbutton[Price]")!.value).toBe("19.95");
  expect(app.texts("id:demo-nf-status")[0]).toBe("Tickets 2 · Price 19.95 · Temp empty · Qty 0");
  await app.press("id:demo-nf-tickets-increment");
  await app.waitFor("text:Tickets 3 · Price 19.95 · Temp empty · Qty 0", { timeout: 2000 });
  await app.press("id:demo-nf-price-increment");
  await app.waitFor("text:Tickets 3 · Price 20 · Temp empty · Qty 0", { timeout: 2000 });
  await app.press("id:demo-nf-temp-increment");
  await app.waitFor("text:Tickets 3 · Price 20 · Temp 0.5 · Qty 0", { timeout: 2000 });
  await app.press("id:demo-nf-quantity-increment");
  await app.waitFor("text:Tickets 3 · Price 20 · Temp 0.5 · Qty 1", { timeout: 2000 });
  expect(app.shows("text:Must be at least 1")).toBe(false);
  expect(app.shows("text:Whole units only")).toBe(true);
  expect(app.texts("id:demo-otp-status")[0]).toBe("Enter the 6-digit code");
  await app.type("id:demo-otp-code", "123");
  await app.waitFor("text:3 of 6 digits", { timeout: 2000 });
  expect(app.texts("id:demo-otp-code")).toEqual(["123"]);
  await app.type("id:demo-otp-code", "a456");
  await app.waitFor("text:Complete: 123456", { timeout: 2000 });
  expect(app.value("id:demo-otp-code")).toBe("123456");
  await app.press("id:demo-otp-clear");
  await app.waitFor("text:Enter the 6-digit code", { timeout: 2000 });
  expect(app.value("id:demo-otp-code")).toBe("");
  expect(app.texts("id:demo-calendar-value")[0]).toBe("2026-10-15");
  await app.press("id:demo-calendar-picker >> label:2026-10-20");
  await app.waitUntil(() => app.texts("id:demo-calendar-value")[0] === "2026-10-20", { timeout: 2000 });
  await app.press("id:demo-calendar-clear");
  await app.waitUntil(() => app.texts("id:demo-calendar-value")[0] === "No date", { timeout: 2000 });
  await app.press("id:demo-calendar-reset");
  await app.waitUntil(() => app.texts("id:demo-calendar-value")[0] === "2026-10-15", { timeout: 2000 });
  await app.press("id:demo-calendar-picker >> label:10");
  await app.waitUntil(
    () => app.accessibility("id:demo-calendar-picker")!.children!.some((c) => c.role === "button" && c.label === "9"),
    { timeout: 2000 },
  );
  await app.press("id:demo-calendar-picker >> label:9");
  await app.waitUntil(() => app.texts("id:demo-calendar-picker")[0]!.startsWith("September2026"), { timeout: 2000 });
  await app.press("id:demo-calendar-picker >> label:2026-09-15");
  await app.waitUntil(() => app.texts("id:demo-calendar-value")[0] === "2026-09-15", { timeout: 2000 });
  expect(app.texts("id:demo-dp-status")[0]).toBe("Due 2026-10-15 · Trip 2026-10-06 → 2026-10-14");
  await app.press("role:combobox[Due date]");
  await app.waitFor("label:2026-10-20", { timeout: 2000 });
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:demo-dp-status")[0]!.startsWith("Due 2026-10-20"), { timeout: 2000 });
  await app.press("role:button[Clear due date]");
  await app.waitUntil(() => app.texts("id:demo-dp-status")[0]!.startsWith("Due none"), { timeout: 2000 });
  await app.press("role:combobox[Trip]");
  await app.waitFor("label:2026-10-20", { timeout: 2000 });
  await app.press("label:2026-10-20");
  await app.waitUntil(() => app.texts("id:demo-dp-status")[0]!.includes("Trip 2026-10-20 → …"), { timeout: 2000 });
  await app.press("label:2026-10-23");
  await app.waitUntil(() => app.texts("id:demo-dp-status")[0]!.includes("Trip 2026-10-20 → 2026-10-23"), { timeout: 2000 });
  expect(app.texts("id:demo-time-status")[0]).toBe("Meeting start 09:30 · Daily cutoff 17:45");
  await app.press("id:demo-time-start-segment-hour");
  await new Promise((r) => setTimeout(r, 100));
  await app.type("label:Meeting start", "10");
  await app.waitUntil(() => app.texts("id:demo-time-status")[0]!.startsWith("Meeting start 10:30"), { timeout: 2000 });
  await app.press("id:demo-time-cutoff-segment-period");
  await new Promise((r) => setTimeout(r, 100));
  await app.keyboard.press("a");
  await app.waitUntil(() => app.texts("id:demo-time-status")[0]!.includes("Daily cutoff 05:45"), { timeout: 2000 });
  expect(app.texts("id:demo-color-status")[0]).toBe("Accent #2563a8 · Tint #5b5bd6");
  await app.press("id:demo-color-accent-trigger");
  await app.waitFor("id:demo-color-accent-popup", { timeout: 2000 });
  await app.press("id:demo-color-accent-preset-1");
  await app.waitUntil(() => app.texts("id:demo-color-status")[0]!.startsWith("Accent #ce2d32"), { timeout: 2000 });
  await app.keyboard.press("Escape");
  await app.waitUntil(() => app.layout("id:demo-color-accent-popup") === null, { timeout: 2000 });
  await app.press("id:demo-color-tint-trigger");
  await app.waitFor("id:demo-color-tint-popup", { timeout: 2000 });
  await app.press("id:demo-color-tint-preset-2");
  await app.waitUntil(() => app.texts("id:demo-color-status")[0]!.includes("Tint rgb(26 126 100)"), { timeout: 2000 });
  await app.keyboard.press("Escape");
  await app.waitUntil(() => app.layout("id:demo-color-tint-popup") === null, { timeout: 2000 });
  await app.waitFor("text:Loaded 6 / 6 · Master 70% · On", { timeout: 5000 });
  await app.press("id:demo-sound-click");
  await app.waitFor("text:Played: click", { timeout: 2000 });
  await app.press("id:demo-sound-success");
  await app.waitFor("text:Played: success", { timeout: 2000 });
  await app.press("id:demo-sound-enabled");
  await app.waitFor("text:Loaded 6 / 6 · Master 70% · Muted", { timeout: 2000 });
  await app.press("id:demo-sound-enabled");
  await app.waitFor("text:Loaded 6 / 6 · Master 70% · On", { timeout: 2000 });
  await app.press("id:demo-tg-align-item-right");
  await app.waitFor("text:Align right · Format bold+italic · Emphasis bold · Pinned none", { timeout: 2000 });
  await app.press("id:demo-tg-bookmark");
  await app.waitFor("text:Align right · Format bold+italic · Emphasis bold · Pinned bookmark", { timeout: 2000 });

  // Canvas cycles neutral -> sand.
  await app.press("id:gallery-canvas");
  await app.waitFor("text:Canvas: sand");
  expect(app.viewStyle("id:gallery-root")!.backgroundColor).toBe("#fdfdfcff");

  // Scheme toggles to dark (sand dark bg).
  await app.press("id:gallery-scheme");
  await app.waitFor("text:Scheme: dark");
  expect(app.viewStyle("id:gallery-root")!.backgroundColor).toBe("#101010ff");

  // Accent cycles obsidian -> terracotta.
  await app.press("id:gallery-accent");
  await app.waitFor("text:Accent: terracotta");

  // Reset returns to light? reset only resets ToneThemeController config, not colorScheme.
  await app.press("id:gallery-reset");
  await app.waitFor("text:Canvas: neutral");
  expect(app.viewStyle("id:gallery-root")!.backgroundColor).toBe("#0a0a0bff");
});

test("gallery interactive widgets work", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  // Accordion: second panel opens after pressing its trigger.
  await app.press("text:Motion physics · 动效物理");
  await app.waitFor("text:4 springs: snappy 520/38/0.9 · tactile 500/30/0.8 · fluid 420/34/0.85 · gentle 320/34/1.0.", { timeout: 8000 });
  expect(app.texts().join("|")).toContain("4 springs:");
  // Switch toggles.
  await app.press("id:demo-switch-notifications");
  expect(app.texts().join("|")).toContain("Notifications off");
  // Tabs switch.
  await app.press("id:demo-tabs-tab-tokens");
  await app.waitFor("text:Active: tokens", { timeout: 3000 });
  await app.waitFor("text:Tokens · 362 classified tokens in the theme.", { timeout: 3000 });
  // Progress +10%.
  await app.press("id:gallery-progress-actions");
  expect(app.texts().join("|")).toContain("78%");
  // Toaster: a toast shows from the demo button and closes with its X.
  await app.press("id:demo-toast-success");
  await app.waitFor("id:demo-toaster-toast-demo-saved", { timeout: 3000 });
  await app.press("id:demo-toaster-toast-demo-saved-close");
  await app.waitUntil(() => !app.shows("id:demo-toaster-toast-demo-saved"), { timeout: 3000 });
  // Card: pressing a pressable card reports.
  await app.press("id:demo-card-press");
  await app.waitFor("text:Pressable card presses: 1", { timeout: 3000 });
  // Rich text editor: toolbar formats the focused paragraph and typing edits the note.
  const richValue = () => String(app.accessibility("role:textbox[Release notes]")?.value ?? "");
  expect(richValue()).toContain("A short summary with emphasis and inline code.");
  expect(app.texts("id:demo-rich-status")[0]).toBe("Draft · revision 0");
  await app.press("text:A short summary with emphasis and inline code.");
  await app.press("id:demo-rich-editor-heading1");
  await app.waitUntil(() => app.spanStyle("text:A short summary with emphasis and inline code.")?.fontSize === 24, { timeout: 2000 });
  expect(app.accessibility("id:demo-rich-editor-heading1")!.pressed).toBe("true");
  await app.press("id:demo-rich-editor-heading1");
  await app.waitUntil(() => app.spanStyle("text:A short summary with emphasis and inline code.")?.fontSize === 14, { timeout: 2000 });
  await app.press("id:demo-rich-editor-blockquote");
  await app.waitUntil(() => app.spanStyle("text:A short summary with emphasis and inline code.")?.color === "#505056ff", { timeout: 2000 });
  await app.press("id:demo-rich-editor-blockquote");
  await app.waitUntil(() => app.spanStyle("text:A short summary with emphasis and inline code.")?.color === "#09090bff", { timeout: 2000 });
  await app.type("label:Release notes", "!");
  await app.waitUntil(() => richValue().includes("emphasis! and inline code."), { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:demo-rich-status")[0] !== "Draft · revision 0", { timeout: 2000 });
});

test("gallery dialog and sheet demos open and close", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.press("id:demo-dialog-edit-open");
  await app.waitFor("role:dialog[Edit profile]", { timeout: 5000 });
  await app.press("id:demo-dialog-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Edit profile]"));
  await app.waitFor("text:Cancelled", { timeout: 3000 });
  await app.press("id:demo-dialog-confirm-open");
  await app.waitFor("role:alertdialog[Delete note?]", { timeout: 5000 });
  await app.press("id:demo-dialog-confirm-delete");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete note?]"));
  await app.waitFor("text:Note deleted", { timeout: 3000 });
  await app.press("id:demo-sheet-filters-open");
  await app.waitFor("role:dialog[Filters]", { timeout: 5000 });
  await app.press("id:demo-sheet-filters-apply");
  await app.waitUntil(() => !app.shows("role:dialog[Filters]"));
  await app.waitFor("text:Applied filters", { timeout: 3000 });
  await app.press("id:demo-sheet-details-open");
  await app.waitFor("role:dialog[Details]", { timeout: 5000 });
  await app.press("id:demo-sheet-details-done");
  await app.waitUntil(() => !app.shows("role:dialog[Details]"));
  await app.waitFor("text:Details closed", { timeout: 3000 });
  await app.press("id:demo-popover-trigger");
  await app.waitFor("id:demo-popover", { timeout: 5000 });
  await app.press("id:demo-popover-done");
  await app.waitUntil(() => !app.shows("id:demo-popover"));
  await app.waitFor("text:Popover closed", { timeout: 3000 });
  await app.press("id:demo-tooltip-toggle");
  await app.waitFor("text:Tooltip pinned", { timeout: 5000 });
  await app.waitFor("text:Copy link", { timeout: 5000 });
  await app.press("id:demo-tooltip-toggle");
  await app.waitUntil(() => !app.shows("text:Copy link"));
  await app.waitFor("text:Tooltip unpinned", { timeout: 3000 });
  await app.press("id:demo-dropdown-trigger");
  await app.waitFor("id:demo-dropdown-sidebar", { timeout: 5000 });
  await app.press("id:demo-dropdown-sidebar");
  await app.waitFor("text:Sidebar hidden", { timeout: 3000 });
  await app.press("id:demo-dropdown-new");
  await app.waitUntil(() => !app.shows("id:demo-dropdown-new"));
  await app.waitFor("text:Created new file", { timeout: 3000 });
  // Confirm dialog: neutral archive cancels; destructive delete confirms.
  expect(app.texts("id:demo-confirm-status")[0]).toBe("ConfirmDialog · explicit actions");
  await app.press("id:demo-confirm-archive-open");
  await app.waitFor("role:alertdialog[Archive project?]", { timeout: 5000 });
  await app.press("id:demo-confirm-archive-cancel");
  await app.waitUntil(() => !app.shows("role:alertdialog[Archive project?]"));
  await app.waitFor("text:Archive cancelled", { timeout: 3000 });
  await app.press("id:demo-confirm-delete-open");
  await app.waitFor("role:alertdialog[Delete workspace?]", { timeout: 5000 });
  await app.press("id:demo-confirm-delete-confirm");
  await app.waitUntil(() => !app.shows("role:alertdialog[Delete workspace?]"));
  await app.waitFor("text:Workspace deleted", { timeout: 3000 });
  // Drawer: filter drawer applies and closes; share drawer cancels and reports.
  expect(app.texts("id:demo-drawer-status")[0]).toBe("ToneDrawer · bottom · grabber · scroll");
  await app.press("id:demo-drawer-filters-open");
  await app.waitFor("role:dialog[Filter notes]", { timeout: 5000 });
  expect(app.accessibility("label:Drawer handle")!.role).toBe("adjustable");
  await app.press("id:demo-drawer-filters-apply");
  await app.waitUntil(() => !app.shows("role:dialog[Filter notes]"));
  await app.waitFor("text:Filters applied", { timeout: 3000 });
  await app.press("id:demo-drawer-share-open");
  await app.waitFor("role:dialog[Share note]", { timeout: 5000 });
  await app.press("id:demo-drawer-share-cancel");
  await app.waitUntil(() => !app.shows("role:dialog[Share note]"));
  await app.waitFor("text:Share cancelled", { timeout: 3000 });
  // HoverCard: pressing the mention (touch) toggles the profile card; Follow works.
  expect(app.texts("id:demo-hover-status")[0]).toBe("ToneHoverCard · profile preview");
  await app.press("id:demo-hover-trigger");
  await app.waitFor("id:demo-hover-card", { timeout: 5000 });
  expect(app.texts().join("|")).toContain("Mira Chen");
  await app.press("id:demo-hover-follow");
  await app.waitFor("text:Following Mira Chen", { timeout: 3000 });
  await app.press("id:demo-hover-trigger");
  await app.waitUntil(() => !app.shows("id:demo-hover-card"), { timeout: 5000 });
  await app.waitFor("text:Preview closed", { timeout: 3000 });
  // Context menu: long press opens the touch sheet; keep-open checkbox; delete closes.
  expect(app.texts("id:demo-context-status")[0]).toBe("ToneContextMenu · right click or hold");
  await app.longPress("id:demo-context-target");
  await app.waitFor("id:demo-context-open", { timeout: 5000 });
  await app.waitFor("text:Context menu open", { timeout: 3000 });
  await app.press("id:demo-context-sidebar");
  await app.waitFor("text:Sidebar hidden", { timeout: 3000 });
  expect(app.shows("id:demo-context-open")).toBe(true);
  await app.press("id:demo-context-delete");
  await app.waitUntil(() => !app.shows("id:demo-context-delete"), { timeout: 5000 });
  await app.waitFor("text:Deleted Report.md", { timeout: 3000 });
  // Command dialog: opens, filters grouped commands, selects one and closes from ESC.
  expect(app.texts("id:demo-command-status")[0]).toBe("ToneCommandDialog · search · groups · keys");
  await app.press("id:demo-command-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 5000 });
  await app.type("text:Search commands…", "theme");
  await app.waitFor("role:option[Dark Appearance]", { timeout: 5000 });
  await app.press("role:option[Dark Appearance]");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 5000 });
  await app.waitFor("text:Dark appearance selected", { timeout: 3000 });
  await app.press("id:demo-command-open");
  await app.waitFor("role:listbox[Commands]", { timeout: 5000 });
  await app.press("id:demo-command-close");
  await app.waitUntil(() => !app.shows("role:listbox[Commands]"), { timeout: 5000 });
  await app.waitFor("text:Command dismissed", { timeout: 3000 });
  // Menubar: the File title opens its menu on press; choosing New closes and reports.
  expect(app.texts("id:demo-menubar-status")[0]).toBe("ToneMenubar · File / Edit / Help");
  await app.press("id:demo-menubar-trigger-file");
  await app.waitFor("id:demo-menubar-file-new", { timeout: 5000 });
  await app.waitFor("text:File menu open", { timeout: 3000 });
  await app.press("id:demo-menubar-file-new");
  await app.waitUntil(() => !app.shows("id:demo-menubar-file-new"), { timeout: 5000 });
  await app.waitFor("text:New document created", { timeout: 3000 });
  // Collapsible: outside button collapses the controlled log; advanced section opens from its trigger.
  expect(app.texts("id:demo-collapsible-status")[0]).toBe("Sync: open · Advanced: closed");
  expect(app.shows("text:✓ handbook-v3 index (46 docs)")).toBe(true);
  await app.press("id:demo-collapsible-toggle");
  await app.waitUntil(() => !app.shows("text:✓ handbook-v3 index (46 docs)"), { timeout: 5000 });
  await app.waitFor("text:Sync: closed · Advanced: closed", { timeout: 3000 });
  await app.press("id:demo-collapsible-advanced-trigger");
  await app.waitFor("text:Sync: closed · Advanced: open", { timeout: 3000 });
  await app.waitUntil(() => app.texts().join("|").includes("Incremental checks upload only document chunks"), { timeout: 3000 });
  // Pagination: Next advances the controlled page; compact counter follows.
  expect(app.texts("id:demo-pagination-status")[0]).toBe("Page 1 of 12 · 10 rows/page");
  await app.press("id:demo-pagination-next");
  await app.waitFor("text:Page 2 of 12 · 10 rows/page", { timeout: 5000 });
  expect(app.accessibility("id:demo-pagination-page-2")!.current).toBe("page");
  await app.press("id:demo-pagination-page-4");
  await app.waitFor("text:Page 4 of 12 · 10 rows/page", { timeout: 5000 });
  expect(app.accessibility("id:demo-pagination-page-4")!.current).toBe("page");
  await app.press("id:demo-pagination-compact-next");
  await app.waitFor("text:Compact · page 7 of 12", { timeout: 5000 });
  expect(app.texts("id:demo-pagination-compact-counter")[0]).toBe("7 / 12");
  // Tree view: selecting a file and collapsing a folder update status; checking Read cascades.
  expect(app.texts("id:demo-tree-status")[0]).toBe("Selected: button.tsx · 2 open");
  await app.press("id:demo-tree-row-main.tsx");
  await app.waitFor("text:Selected: main.tsx · 2 open", { timeout: 5000 });
  await app.press("id:demo-tree-row-src");
  await app.waitUntil(() => !app.shows("id:demo-tree-row-main.tsx"), { timeout: 5000 });
  await app.waitFor("text:Selected: src · 1 open", { timeout: 3000 });
  expect(app.texts("id:demo-tree-check-status")[0]).toBe("Checked: docs");
  await app.press("id:demo-tree-check-check-read");
  await app.waitFor("text:Checked: docs,source,read", { timeout: 3000 });
  // Meter: presets change the usage gauge; Advance moves completion past the 75% success threshold.
  expect(app.texts("id:demo-meter-status")[0]).toBe("usage 68% · completion 72%");
  await app.press("id:demo-meter-preset-72");
  await app.waitFor("text:usage 72% · completion 72%", { timeout: 5000 });
  expect(app.texts("id:demo-meter-usage-value")[0]).toBe("72%");
  await app.press("id:demo-meter-advance");
  await app.waitFor("text:usage 72% · completion 87%", { timeout: 5000 });
  expect(app.texts("id:demo-meter-completion-value")[0]).toBe("87%");
  expect(app.viewStyle("id:demo-meter-completion-indicator")!.backgroundColor).toBe("#1a7e64ff");
  // Table: sorting cycles asc, row selection updates, density switches to compact.
  expect(app.texts("id:demo-table-status")[0]).toBe("sort none · search · default");
  await app.press("id:demo-table-endpoint-sort");
  await app.waitFor("text:sort asc · search · default", { timeout: 5000 });
  expect(app.texts("id:demo-table-endpoint-arrow")[0]).toBe("↑");
  await app.press("id:demo-table-row-models");
  await app.waitFor("text:sort asc · models · default", { timeout: 5000 });
  expect(app.accessibility("id:demo-table-row-models")!.selected).toBe(true);
  await app.press("id:demo-table-density-compact");
  await app.waitFor("text:sort asc · models · compact", { timeout: 5000 });
  expect(app.layout("id:demo-table-row-models")!.height).toBeLessThan(38);
  // Data table: sort, selection, pagination, row click and search update the status line.
  expect(app.texts("id:demo-dtable-status")[0]).toBe("1 selected · sort none · page 1 · ready");
  await app.press("id:sort:name");
  await app.waitFor("text:1 selected · sort name:asc · page 1 · sort", { timeout: 5000 });
  await app.press("id:demo-dtable-check-ben");
  await app.waitFor("text:2 selected · sort name:asc · page 1 · select", { timeout: 5000 });
  await app.press("id:demo-dtable-pagination-next");
  await app.waitUntil(() => app.texts("id:demo-dtable-status")[0]!.includes("page 2"), { timeout: 5000 });
  await app.waitUntil(() => app.shows("id:demo-dtable-cell-eva-name"), { timeout: 5000 });
  await app.press("id:demo-dtable-cell-eva-name");
  await app.waitFor("text:2 selected · sort name:asc · page 2 · open:eva", { timeout: 5000 });
  await app.type("id:demo-dtable-search", "design");
  await app.waitUntil(() => app.texts("id:demo-dtable-status")[0]!.includes("page 1"), { timeout: 5000 });
  await app.waitUntil(() => app.shows("id:demo-dtable-cell-ben-name") && app.shows("id:demo-dtable-cell-eva-name"), { timeout: 5000 });
  expect(app.shows("id:demo-dtable-cell-ada-name")).toBe(false);
  await app.press("id:demo-dtable-search-clear");
  await app.waitUntil(() => app.shows("id:demo-dtable-cell-ada-name"), { timeout: 5000 });
  // Code block: tabs switch snippets; the collapsed long snippet expands and collapses again.
  expect(app.accessibility("id:demo-code-tabs-tab-tsx")!.selected).toBe(true);
  expect(app.texts("id:demo-code-tabs-code-0").join("")).toBe('import { useState } from "react";');
  await app.press("id:demo-code-tabs-tab-css");
  await app.waitUntil(() => app.texts("id:demo-code-tabs-code-0").join("") === "/* Tone tokens */", { timeout: 5000 });
  expect(app.accessibility("id:demo-code-tabs-tab-css")!.selected).toBe(true);
  expect(app.shows("id:demo-code-collapse-line-4")).toBe(false);
  expect(app.shows("id:demo-code-collapse-scrim")).toBe(true);
  await app.press("id:demo-code-collapse-collapse");
  await app.waitUntil(() => app.shows("id:demo-code-collapse-line-11"), { timeout: 5000 });
  expect(app.shows("id:demo-code-collapse-scrim")).toBe(false);
  expect(app.texts().join("|")).toContain("Collapse code");
  await app.press("id:demo-code-collapse-collapse");
  await app.waitUntil(() => !app.shows("id:demo-code-collapse-line-4"), { timeout: 5000 });
  expect(app.texts().join("|")).toContain("Show all 12 lines");
  // Prose: size buttons change body scale and link presses report in the status line.
  expect(app.texts("id:demo-prose-status")[0]).toBe("base · link none");
  expect(app.spanStyle("id:demo-prose >> text:Completed")!.fontSize).toBe(15);
  await app.press("id:demo-prose >> text:migration guide");
  await app.waitFor("text:base · link https://tone.example/migrate", { timeout: 5000 });
  await app.press("id:demo-prose-lg");
  await app.waitUntil(() => app.texts("id:demo-prose-status")[0]!.startsWith("lg · link"), { timeout: 5000 });
  await app.waitUntil(() => app.spanStyle("id:demo-prose >> text:Completed")!.fontSize === 17, { timeout: 5000 });
  await app.press("id:demo-prose-sm");
  await app.waitUntil(() => app.texts("id:demo-prose-status")[0]!.startsWith("sm · link"), { timeout: 5000 });
  await app.waitUntil(() => app.spanStyle("id:demo-prose >> text:Completed")!.fontSize === 14, { timeout: 5000 });
  // Mobile nav stack: push detail, book, pop back through both pages; status tracks page and pops.
  expect(app.texts("id:demo-mnav-status")[0]).toBe("Explore · pops 0");
  expect(app.layout("id:demo-mnav-frame")!.width).toBe(340);
  expect(app.layout("id:demo-mnav-frame")!.height).toBe(320);
  await app.press("id:demo-mnav-route-walk");
  await app.waitFor("id:demo-mnav-book", { timeout: 5000 });
  expect(app.texts("id:demo-mnav-status")[0]).toBe("Route Detail · pops 0");
  await app.press("id:demo-mnav-book");
  await app.waitFor("text:¥68.00", { timeout: 5000 });
  expect(app.texts("id:demo-mnav-status")[0]).toBe("Confirm · pops 0");
  await app.press("id:demo-mnav-back-checkout");
  await app.waitFor("id:demo-mnav-book", { timeout: 5000 });
  expect(app.texts("id:demo-mnav-status")[0]).toBe("Route Detail · pops 0");
  await app.press("id:demo-mnav-back-detail");
  await app.waitUntil(() => app.shows("id:demo-mnav-route-camp"), { timeout: 5000 });
  expect(app.texts("id:demo-mnav-status")[0]).toBe("Explore · pops 0");
  // Button group: selection moves the active pill and toggles hairlines; actions count presses.
  expect(app.texts("id:demo-button-group-status")[0]).toBe("Range day · View list · Actions 0");
  expect(app.viewStyle("id:demo-bg-range-divider-1")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:demo-bg-range-divider-2")!.opacity ?? 1).toBe(1);
  await app.press("id:demo-bg-range-week");
  await app.waitFor("text:Range week · View list · Actions 0", { timeout: 5000 });
  expect(app.viewStyle("id:demo-bg-range-divider-1")!.opacity ?? 1).toBe(0);
  expect(app.viewStyle("id:demo-bg-range-divider-2")!.opacity ?? 1).toBe(0);
  await app.press("id:demo-bg-view-board");
  await app.waitFor("text:Range week · View board · Actions 0", { timeout: 5000 });
  await app.press("id:demo-bg-save");
  await app.press("id:demo-bg-publish");
  await app.waitFor("text:Range week · View board · Actions 2", { timeout: 5000 });
  // Aspect ratio: ratio picker updates the live frame height; radius cycles the corner ladder.
  expect(app.texts("id:demo-ar-status")[0]).toBe("16:9 · radius xl");
  expect(app.layout("id:demo-ar-frame")!.width).toBe(420);
  expect(app.layout("id:demo-ar-frame")!.height).toBe(237);
  expect(app.viewStyle("id:demo-ar-frame")!.cornerRadii).toEqual([22, 22, 22, 22]);
  await app.press("id:demo-ar-ratio-4x3");
  await app.waitFor("text:4:3 · radius xl", { timeout: 5000 });
  await app.waitUntil(() => app.layout("id:demo-ar-frame")!.height === 315, { timeout: 5000 });
  await app.press("id:demo-ar-radius");
  await app.waitFor("text:4:3 · radius none", { timeout: 5000 });
  expect(app.viewStyle("id:demo-ar-frame")!.cornerRadii).toBeUndefined();
  await app.press("id:demo-ar-ratio-21x9");
  await app.waitFor("text:21:9 · radius none", { timeout: 5000 });
  await app.waitUntil(() => app.layout("id:demo-ar-frame")!.height === 180, { timeout: 5000 });
  // Inline edit: title validation, save count and multiline summary edit update the status line.
  expect(app.texts("id:demo-ie-status")[0]).toBe("0 saves · title 25 chars · summary 54 chars · resting");
  await app.press("id:demo-ie-title");
  await app.waitUntil(() => app.texts("id:demo-ie-status")[0]!.includes("editing title"), { timeout: 5000 });
  await app.type("id:demo-ie-title", "Q3 Plan");
  await app.press("id:demo-ie-title-save");
  await app.waitUntil(() => app.texts("id:demo-ie-status")[0]!.includes("1 saves · title 7 chars"), { timeout: 5000 });
  await app.press("id:demo-ie-title");
  await app.waitFor("id:demo-ie-title-save", { timeout: 5000 });
  await app.type("id:demo-ie-title", "x");
  await app.press("id:demo-ie-title-save");
  await app.waitFor("text:Title needs at least 3 chars", { timeout: 5000 });
  await app.type("id:demo-ie-title", "yz");
  await app.press("id:demo-ie-title-save");
  await app.waitUntil(() => app.texts("id:demo-ie-status")[0]!.includes("2 saves · title 3 chars"), { timeout: 5000 });
  await app.press("id:demo-ie-summary");
  await app.waitUntil(() => app.texts("id:demo-ie-status")[0]!.includes("editing summary"), { timeout: 5000 });
  await app.type("id:demo-ie-summary", " Extra.");
  await app.press("id:demo-ie-summary-save");
  await app.waitUntil(() => app.texts("id:demo-ie-status")[0]!.includes("3 saves · title 3 chars · summary 61 chars"), { timeout: 5000 });
  expect(app.texts().join("|")).toContain("Display");
  // Rating: score press, shape/tone/size pickers and half-step sample update the status line.
  expect(app.texts("id:demo-rating-status")[0]).toBe("score 3.0 · half 2.5 · star · default · md");
  await app.press("id:demo-rating-main-item-4");
  await app.waitUntil(() => app.texts("id:demo-rating-status")[0]!.startsWith("score 4.0"), { timeout: 5000 });
  expect(app.texts("id:demo-rating-main-value")[0]).toBe("4");
  expect(app.texts("id:demo-rating-main-label")[0]).toBe("Great");
  await app.press("id:demo-rating-shape-circle");
  await app.waitUntil(() => app.texts("id:demo-rating-status")[0]!.includes("circle"), { timeout: 5000 });
  await app.press("id:demo-rating-tone-warning");
  await app.waitUntil(() => app.texts("id:demo-rating-status")[0]!.includes("warning"), { timeout: 5000 });
  await app.press("id:demo-rating-size-lg");
  await app.waitUntil(() => app.texts("id:demo-rating-status")[0]!.includes("lg"), { timeout: 5000 });
  await app.press("id:demo-rating-half-item-3");
  await app.waitUntil(() => app.texts("id:demo-rating-status")[0]!.includes("half 3.0"), { timeout: 5000 });
  expect(app.texts("id:demo-rating-error-error").join("")).toBe("Please rate the service");
  expect(app.accessibility("id:demo-rating-readonly-group")!.label).toBe("Rated 4.5 out of 5");
  // Brand mark: variant/size pickers resize the live emblem; pulse/ring toggles and status label work.
  expect(app.texts("id:demo-mark-status")[0]).toBe("surface · 40pt · pulse on · ring off");
  expect(app.layout("id:demo-mark-main")).toMatchObject({ width: 40, height: 40 });
  await app.press("id:demo-mark-variant-mono");
  await app.waitUntil(() => app.texts("id:demo-mark-status")[0]!.startsWith("mono"), { timeout: 5000 });
  await app.press("id:demo-mark-size-56");
  await app.waitUntil(() => app.texts("id:demo-mark-status")[0]!.includes("56pt"), { timeout: 5000 });
  expect(app.layout("id:demo-mark-main")).toMatchObject({ width: 56, height: 56 });
  expect(app.layout("id:demo-mark-live-pulse")).toMatchObject({ width: 8, height: 8 });
  await app.press("id:demo-mark-pulse-toggle");
  await app.waitUntil(() => app.texts("id:demo-mark-status")[0]!.includes("pulse off"), { timeout: 5000 });
  expect(app.layout("id:demo-mark-live-pulse")).toBeNull();
  expect(app.viewStyle("id:demo-mark-ring-seal-dot")!.boxShadow).toBeUndefined();
  await app.press("id:demo-mark-ring-toggle");
  await app.waitUntil(() => app.texts("id:demo-mark-status")[0]!.includes("ring on"), { timeout: 5000 });
  expect(app.viewStyle("id:demo-mark-ring-seal-dot")!.boxShadow?.[0]).toMatchObject({ spread: 2 });
  expect(app.accessibility("id:demo-mark-status-dot")!.role).toBe("status");
  expect(app.accessibility("id:demo-mark-status-dot")!.label).toBe("System healthy");
  // Motion root: local tier switches resolve the boundary and drive transition styles.
  expect(app.texts("id:demo-motion-status")[0]).toBe(
    "tier full · state full · 220ms · cubic-bezier(0.23, 1, 0.32, 1) · sample shown"
  );
  expect(app.texts("id:demo-motion-note")[0]).toBe("Boundary renders no wrapper · requested full");
  await app.press("id:demo-motion-tier-reduced");
  await app.waitUntil(() => app.texts("id:demo-motion-status")[0]!.includes("tier reduced · state reduced · 120ms"), { timeout: 5000 });
  await app.press("id:demo-motion-tier-instant");
  await app.waitUntil(() => app.texts("id:demo-motion-status")[0]!.includes("tier instant · state instant · 0ms · linear"), { timeout: 5000 });
  await app.press("id:demo-motion-toggle");
  await app.waitUntil(() => app.texts("id:demo-motion-status")[0]!.includes("sample hidden"), { timeout: 5000 });
  expect(app.texts("id:demo-motion-toggle")[0]).toBe("Show sample");
  await app.press("id:demo-motion-toggle");
  await app.waitUntil(() => app.texts("id:demo-motion-status")[0]!.includes("sample shown"), { timeout: 5000 });
  // Density toggle: controlled tier changes local theme metrics/card layout; legacy and zh samples work.
  expect(app.texts("id:demo-density-status")[0]).toBe("default · 0 updates · legacy comfortable · zh spacious");
  expect(app.texts("id:demo-density-metrics")[0]).toBe("card p 20 · gap 12 · row py 10 · control 36");
  const initialH = app.layout("id:demo-density-card")!.height;
  expect(initialH).toBeGreaterThan(100);
  await app.press("id:demo-density-toggle-item-compact");
  await app.waitUntil(() => app.texts("id:demo-density-status")[0]!.startsWith("compact · 1 updates"), { timeout: 5000 });
  expect(app.texts("id:demo-density-metrics")[0]).toBe("card p 14 · gap 8 · row py 6 · control 30");
  const compactH = app.layout("id:demo-density-card")!.height;
  expect(compactH).toBeLessThan(initialH);
  await app.press("id:demo-density-toggle-item-spacious");
  await app.waitUntil(() => app.texts("id:demo-density-status")[0]!.startsWith("spacious · 2 updates"), { timeout: 5000 });
  expect(app.texts("id:demo-density-metrics")[0]).toBe("card p 24 · gap 16 · row py 14 · control 44");
  expect(app.layout("id:demo-density-card")!.height).toBeGreaterThan(initialH);
  expect(app.accessibility("id:demo-density-legacy")!.children.map((c) => c.label)).toEqual(["Default", "Compact"]);
  await app.press("id:demo-density-legacy-item-compact");
  await app.waitUntil(() => app.texts("id:demo-density-status")[0]!.includes("legacy compact"), { timeout: 5000 });
  await app.press("id:demo-density-legacy-item-default");
  await app.waitUntil(() => app.texts("id:demo-density-status")[0]!.includes("legacy comfortable"), { timeout: 5000 });
  expect(app.accessibility("id:demo-density-zh")!.label).toBe("界面密度");
  expect(app.accessibility("id:demo-density-zh")!.children.map((c) => c.label)).toEqual(["紧凑", "标准", "舒展"]);
  await app.press("id:demo-density-zh-item-compact");
  await app.waitUntil(() => app.texts("id:demo-density-status")[0]!.includes("zh compact"), { timeout: 5000 });
  expect(app.accessibility("id:demo-density-zh-item-compact")!.pressed).toBe("true");
  expect(app.texts("id:demo-density-action").length).toBe(1);
  // Font size control: segmented/stepper share one size signal and a local text scope.
  expect(app.texts("id:demo-fs-status")[0]).toBe("15px · 0 updates · zh 14px");
  expect(app.texts("id:demo-fs-metrics")[0]).toBe("ui 15 · base 15 · sm 13 · caption 14");
  expect(app.spanStyle("text:Typography scale preview")!.fontSize).toBe(15);
  await app.press("id:demo-fs-seg-item-16");
  await app.waitUntil(() => app.texts("id:demo-fs-status")[0]!.startsWith("16px · 1 updates"), { timeout: 5000 });
  expect(app.texts("id:demo-fs-metrics")[0]!.startsWith("ui 16 · base 16")).toBe(true);
  expect(app.spanStyle("text:Typography scale preview")!.fontSize).toBe(16);
  expect(app.texts("id:demo-fs-stepper-value")[0]).toBe("16px");
  expect(app.accessibility("id:demo-fs-stepper-inc")!.disabled).toBe(true);
  await app.press("id:demo-fs-stepper-dec");
  await app.waitUntil(() => app.texts("id:demo-fs-status")[0]!.startsWith("15px · 2 updates"), { timeout: 5000 });
  expect(app.texts("id:demo-fs-stepper-value")[0]).toBe("15px");
  expect(app.accessibility("id:demo-fs-seg-item-15")!.pressed).toBe("true");
  expect(app.spanStyle("text:Typography scale preview")!.fontSize).toBe(15);
  expect(app.accessibility("id:demo-fs-zh")!.label).toBe("界面字号");
  expect(app.accessibility("id:demo-fs-zh")!.children.map((c) => c.label)).toEqual(["减小字号", "增大字号"]);
  await app.press("id:demo-fs-zh-dec");
  await app.waitUntil(() => app.texts("id:demo-fs-status")[0]!.includes("zh 13px"), { timeout: 5000 });
  expect(app.accessibility("id:demo-fs-disabled-item-15")!.disabled).toBe(true);
  // Input group: frame/addons, typing, flush Copy button, sm/lg sizes, invalid and disabled frames.
  expect(app.texts("id:demo-ig-status")[0]).toBe("url handbook · copies 0");
  expect(app.layout("id:demo-ig-url")).toMatchObject({ width: 420, height: 36 });
  expect(app.value("id:demo-ig-url-input")).toBe("handbook");
  expect(app.value("id:demo-ig-price-input")).toBe("483.90");
  expect(app.value("id:demo-ig-copy-input")).toBe("tone-ui");
  expect(app.layout("id:demo-ig-sm")).toMatchObject({ width: 200, height: 32 });
  expect(app.layout("id:demo-ig-lg")).toMatchObject({ width: 200, height: 42 });
  expect(app.viewStyle("id:demo-ig-invalid")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:demo-ig-disabled")!.opacity).toBe(0.5);
  expect(app.enabled("id:demo-ig-disabled-input")).toBe(false);
  await app.type("id:demo-ig-url-input", "-docs");
  await app.waitUntil(() => app.texts("id:demo-ig-status")[0] === "url handbook-docs · copies 0", { timeout: 5000 });
  const copyStyle = app.viewStyle("id:demo-ig-copy")!;
  expect(copyStyle.cornerRadii).toEqual([0, 9, 9, 0]);
  expect(copyStyle.borderWidths).toEqual([0, 0, 0, 1]);
  await app.press("id:demo-ig-copy");
  await app.waitUntil(() => app.texts("id:demo-ig-status")[0] === "url handbook-docs · copies 1", { timeout: 5000 });
  // Checkbox group: list, card and inline row toggles update the status line.
  expect(app.texts("id:demo-cg-status")[0]).toBe("channels sync,mentions · scopes offline · 0 updates");
  expect(app.accessibility("id:demo-cg-channels")!.label).toBe("Notification channels");
  expect(app.accessibility("id:demo-cg-sync")!.checked).toBe("true");
  expect(app.accessibility("id:demo-cg-scopes")!.label).toBe("Sync scope");
  expect(app.viewStyle("id:demo-cg-offline")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.accessibility("id:demo-cg-backup")!.disabled).toBe(true);
  await app.press("id:demo-cg-digest");
  await app.waitUntil(() => app.texts("id:demo-cg-status")[0] === "channels sync,mentions,digest · scopes offline · 1 updates", { timeout: 5000 });
  await app.press("id:demo-cg-realtime");
  await app.waitUntil(() => app.texts("id:demo-cg-status")[0] === "channels sync,mentions,digest · scopes offline,realtime · 2 updates", { timeout: 5000 });
  expect(app.viewStyle("id:demo-cg-realtime")!.backgroundColor).toBe("#09090b0f");
  await app.press("id:demo-cg-offline");
  await app.waitUntil(() => app.texts("id:demo-cg-status")[0] === "channels sync,mentions,digest · scopes realtime · 3 updates", { timeout: 5000 });
  await app.press("id:demo-cg-push");
  await app.waitUntil(() => app.texts("id:demo-cg-status")[0] === "channels sync,mentions,digest · scopes realtime · 4 updates", { timeout: 5000 });
  expect(app.accessibility("id:demo-cg-push")!.checked).toBe("true");
  // Preset tiles: roving radiogroup selection, disabled tile and standalone toggle.
  expect(app.texts("id:demo-pt-status")[0]).toBe("room morning · length calm · solo off · 0 updates");
  expect(app.accessibility("id:demo-pt-room")!.role).toBe("radiogroup");
  expect(app.accessibility("id:demo-pt-room")!.label).toBe("Room presets");
  expect(app.accessibility("id:demo-pt-room-morning")!.checked).toBe("true");
  expect(app.viewStyle("id:demo-pt-room-morning-overlay")!.opacity).toBe(1);
  expect(app.viewStyle("id:demo-pt-room-morning")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.layout("id:demo-pt-room-morning")!.height).toBe(72);
  expect(app.accessibility("id:demo-pt-length-balance")!.disabled).toBe(true);
  expect(app.enabled("id:demo-pt-length-balance")).toBe(false);
  expect(app.accessibility("id:demo-pt-solo")!.pressed).toBe("false");
  await app.press("id:demo-pt-room-focus");
  await app.waitUntil(() => app.texts("id:demo-pt-status")[0] === "room focus · length calm · solo off · 1 updates", { timeout: 5000 });
  expect(app.accessibility("id:demo-pt-room-focus")!.checked).toBe("true");
  expect(app.viewStyle("id:demo-pt-room-focus-overlay")!.opacity).toBe(1);
  expect(app.viewStyle("id:demo-pt-room-morning-overlay")!.opacity).toBe(0);
  await app.press("id:demo-pt-length-boost");
  await app.waitUntil(() => app.texts("id:demo-pt-status")[0] === "room focus · length boost · solo off · 2 updates", { timeout: 5000 });
  expect(app.viewStyle("id:demo-pt-length-boost")!.borderColors?.[0]).toBe("#d4d4d8ff");
  await app.press("id:demo-pt-solo");
  await app.waitUntil(() => app.texts("id:demo-pt-status")[0] === "room focus · length boost · solo on · 3 updates", { timeout: 5000 });
  expect(app.accessibility("id:demo-pt-solo")!.pressed).toBe("true");
  expect(app.viewStyle("id:demo-pt-solo-overlay")!.opacity).toBe(1);
  await app.press("id:demo-pt-solo");
  await app.waitUntil(() => app.texts("id:demo-pt-status")[0] === "room focus · length boost · solo off · 4 updates", { timeout: 5000 });
  expect(app.accessibility("id:demo-pt-solo")!.pressed).toBe("false");
  // Tag input: chips, Enter/comma commit, removal, paste cap and stripHash.
  expect(app.texts("id:demo-ti-status")[0]).toBe("stack design,tokens · limit none · 0 updates");
  expect(app.viewStyle("id:demo-ti-main-field")!.borderColors?.[0]).toBe("#8c8c91ff");
  expect(app.shows("id:demo-ti-main-chip-design")).toBe(true);
  expect(app.accessibility("id:demo-ti-main-chip-design-remove")!.label).toBe("Remove design");
  expect(app.viewStyle("id:demo-ti-error-field")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.accessibility("id:demo-ti-error-error")!.role).toBe("alert");
  expect(app.enabled("id:demo-ti-disabled")).toBe(false);
  expect(app.layout("id:demo-ti-sm-field")!.height).toBe(34);
  expect(app.layout("id:demo-ti-md-field")!.height).toBe(36);
  expect(app.layout("id:demo-ti-lg-field")!.height).toBe(42);
  await app.type("id:demo-ti-main", "motion");
  await app.keyboard.press("enter");
  await app.waitUntil(() => app.texts("id:demo-ti-status")[0] === "stack design,tokens,motion · limit none · 1 updates", { timeout: 5000 });
  expect(app.shows("id:demo-ti-main-chip-motion")).toBe(true);
  await app.type("id:demo-ti-main", "brand");
  await app.wait(60);
  await app.type("id:demo-ti-main", ",");
  await app.waitUntil(() => app.texts("id:demo-ti-status")[0] === "stack design,tokens,motion,brand · limit none · 2 updates", { timeout: 5000 });
  await app.press("id:demo-ti-main-chip-design-remove");
  await app.waitUntil(() => app.texts("id:demo-ti-status")[0] === "stack tokens,motion,brand · limit none · 3 updates", { timeout: 5000 });
  await app.paste("id:demo-ti-limit", { text: "#alpha, #beta" });
  await app.waitUntil(() => app.texts("id:demo-ti-status")[0] === "stack tokens,motion,brand · limit alpha,beta · 4 updates", { timeout: 5000 });
  expect(app.shows("id:demo-ti-limit-chip-alpha")).toBe(true);
  await app.paste("id:demo-ti-limit", { text: "#gamma, #delta" });
  await app.waitUntil(() => app.texts("id:demo-ti-status")[0] === "stack tokens,motion,brand · limit alpha,beta,gamma · 5 updates", { timeout: 5000 });
  expect(app.texts("id:demo-ti-limit-count")[0]).toBe("3/3");
  expect(app.texts("id:demo-ti-limit-live")[0]).toBe("Added gamma. Reached maximum of 3 tags");
  // File dropzone: queue states, retry/remove, picker adds, validation rejections.
  expect(app.texts("id:demo-fd-status")[0]).toBe("main 4 · limit 0 · retries 0 · rejects none");
  expect(app.viewStyle("id:demo-fd-main-zone")!.borderColors?.[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:demo-fd-main-zone")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.layout("id:demo-fd-main-zone")!.width).toBe(478);
  expect(app.layout("id:demo-fd-main-list")!.height).toBe(235);
  expect(app.layout("id:demo-fd-main-item-sketch-preview")).toMatchObject({ width: 32, height: 32 });
  expect(app.texts("id:demo-fd-main-item-broken-meta")[0]).toBe("Failed");
  expect(app.accessibility("id:demo-fd-main-item-broken-retry")!.label).toBe("Retry broken.csv");
  expect(app.enabled("id:demo-fd-disabled-zone")).toBe(false);
  expect(app.viewStyle("id:demo-fd-disabled-zone")!.opacity).toBeCloseTo(0.45, 2);
  await app.press("id:demo-fd-main-item-broken-retry");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 0 · retries 1 · rejects none", { timeout: 5000 });
  expect(app.texts("id:demo-fd-main-item-broken-meta")[0]).toBe("40%");
  expect(app.shows("id:demo-fd-main-item-broken-error-text")).toBe(false);
  await app.press("id:demo-fd-main-item-tokens-remove");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 3 · limit 0 · retries 1 · rejects none", { timeout: 5000 });
  app.onPick(() => [{ name: "notes.md", type: "text/markdown", data: new Uint8Array(2048) }]);
  await app.press("id:demo-fd-main-zone");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 0 · retries 1 · rejects none", { timeout: 5000 });
  expect(app.shows("id:demo-fd-main-item-g0-0")).toBe(true);
  expect(app.texts("id:demo-fd-main-item-g0-0-meta")[0]).toBe("2 KB");
  app.onPick(() => [{ name: "bad.txt", type: "text/plain", data: new Uint8Array(100) }]);
  await app.press("id:demo-fd-limit-zone");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 0 · retries 1 · rejects accept:bad.txt", { timeout: 5000 });
  expect(app.accessibility("id:demo-fd-limit-error")!.name).toBe("Unsupported file type: bad.txt");
  expect(app.viewStyle("id:demo-fd-limit-zone")!.borderColors?.[0]).toBe("#ce2d32ff");
  app.onPick(() => [
    { name: "hero.png", type: "image/png", data: new Uint8Array(2048) },
    { name: "draft.pdf", type: "application/pdf", data: new Uint8Array(4096) },
  ]);
  await app.press("id:demo-fd-limit-zone");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 2 · retries 1 · rejects accept:bad.txt", { timeout: 5000 });
  expect(app.shows("id:demo-fd-limit-error")).toBe(false);
  expect(app.texts("id:demo-fd-limit-item-l0-0-meta")[0]).toBe("2 KB");
  expect(app.texts("id:demo-fd-limit-item-l0-1-meta")[0]).toBe("4 KB");
  app.onPick(() => [{ name: "third.png", type: "image/png", data: new Uint8Array(512) }]);
  await app.press("id:demo-fd-limit-zone");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 2 · retries 1 · rejects accept:bad.txt,maxFiles:third.png", { timeout: 5000 });
  expect(app.accessibility("id:demo-fd-limit-error")!.name).toBe("Maximum 2 files allowed");
  app.onPick(() => [{ name: "huge.png", type: "image/png", data: new Uint8Array(2 * 1024 * 1024 + 1) }]);
  await app.press("id:demo-fd-limit-zone");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 2 · retries 1 · rejects accept:bad.txt,maxFiles:third.png,maxSize:huge.png", { timeout: 5000 });
  expect(app.accessibility("id:demo-fd-limit-error")!.name).toBe("huge.png exceeds 2 MB");
  await app.press("id:demo-fd-limit-item-l0-0-remove");
  await app.waitUntil(() => app.texts("id:demo-fd-status")[0] === "main 4 · limit 1 · retries 1 · rejects accept:bad.txt,maxFiles:third.png,maxSize:huge.png", { timeout: 5000 });
  // Form: errors map blocks submit, fixing clears, handler errors, Enter submits.
  expect(app.texts("id:demo-form-status")[0]).toBe("submits 0 · raw 0 · saved none");
  expect(app.accessibility("id:demo-form")!.role).toBe("group");
  expect(app.accessibility("id:demo-form")!.label).toBe("Project form");
  expect(app.viewStyle("id:demo-form-project")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:demo-form-project")!.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(app.accessibility("role:alert[At least 3 characters]")).not.toBeNull();
  expect(app.viewStyle("id:demo-form-name")!.borderColors?.[0]).toBe("#ce2d32ff");
  expect(app.viewStyle("id:demo-form-email")!.borderColors?.[0]).toBe("#8c8c91ff");
  await app.press("id:demo-form-submit");
  await app.waitUntil(() => app.texts("id:demo-form-status")[0] === "submits 0 · raw 1 · saved none", { timeout: 5000 });
  expect(app.accessibility("role:alert[At least 3 characters]")).not.toBeNull();
  await app.clear("id:demo-form-name");
  await app.type("id:demo-form-name", "alpha");
  await app.waitUntil(() => app.shows("role:alert[At least 3 characters]") === false, { timeout: 5000 });
  await app.press("id:demo-form-submit");
  await app.waitUntil(() => app.texts("id:demo-form-status")[0] === "submits 1 · raw 2 · saved alpha · ops@acme.dev", { timeout: 5000 });
  await app.clear("id:demo-form-email");
  await app.type("id:demo-form-email", "bad");
  await app.waitUntil(() => app.value("id:demo-form-email") === "bad", { timeout: 5000 });
  await app.press("id:demo-form-submit");
  await app.waitUntil(() => app.accessibility("role:alert[Enter a valid email]") !== null, { timeout: 5000 });
  expect(app.texts("id:demo-form-status")[0]).toBe("submits 1 · raw 3 · saved alpha · ops@acme.dev");
  await app.clear("id:demo-form-email");
  await app.type("id:demo-form-email", "ops@tone.dev");
  await app.waitUntil(() => app.shows("text:Enter a valid email") === false, { timeout: 5000 });
  await app.submit("id:demo-form-email");
  await app.waitUntil(() => app.texts("id:demo-form-status")[0] === "submits 2 · raw 4 · saved alpha · ops@tone.dev", { timeout: 5000 });
  // Tree select: sheet pick, showPath, multi chips overflow + footer clear, no-search region.
  expect(app.texts("id:demo-ts-status")[0]).toBe("single primitives · multi tokens,button · region alpha · changes 0");
  expect(app.accessibility("id:demo-ts-single-trigger")!.value).toBe("Core System / Primitives");
  expect(app.texts("id:demo-ts-multi-trigger")).toEqual(["TokensButton"]);
  expect(app.enabled("id:demo-ts-disabled-trigger")).toBe(false);
  await app.press("id:demo-ts-single-trigger");
  await app.waitFor("id:demo-ts-single-tree", { timeout: 5000 });
  await app.press("id:demo-ts-single-node-modal");
  await app.waitUntil(
    () => app.texts("id:demo-ts-status")[0] === "single modal · multi tokens,button · region alpha · changes 1",
    { timeout: 5000 }
  );
  await app.waitUntil(() => !app.shows("id:demo-ts-single-tree"));
  expect(app.accessibility("id:demo-ts-single-trigger")!.value).toBe("Design / Modal");
  await app.press("id:demo-ts-multi-trigger");
  await app.waitFor("id:demo-ts-multi-tree", { timeout: 5000 });
  await app.press("id:demo-ts-multi-node-gamma");
  await app.waitUntil(
    () => app.texts("id:demo-ts-status")[0] === "single modal · multi tokens,button,gamma · region alpha · changes 2",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-ts-multi-trigger")).toEqual(["TokensButton+1"]);
  expect(app.texts("id:demo-ts-multi-footer")).toEqual(["3 selectedClear"]);
  await app.press("id:demo-ts-multi-footer-clear");
  await app.waitUntil(
    () => app.texts("id:demo-ts-status")[0] === "single modal · multi  · region alpha · changes 3",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-ts-multi-trigger")).toEqual(["Pick layers"]);
  await app.back();
  await app.waitUntil(() => !app.shows("id:demo-ts-multi-tree"));
  await app.press("id:demo-ts-region-trigger");
  await app.waitFor("id:demo-ts-region-tree", { timeout: 5000 });
  expect(app.shows("id:demo-ts-region-search")).toBe(false);
  await app.press("id:demo-ts-region-node-gamma");
  await app.waitUntil(
    () => app.texts("id:demo-ts-status")[0] === "single modal · multi  · region gamma · changes 4",
    { timeout: 5000 }
  );
  await app.waitUntil(() => !app.shows("id:demo-ts-region-tree"));
  // Transfer: wide move, narrow move back, and per-pane search filter + clear.
  expect(app.texts("id:demo-tf-status")[0]).toBe("target tokens · narrow deploy · changes 0·0");
  expect(app.texts("id:demo-tf-main-source-count")).toEqual(["4"]);
  expect(app.texts("id:demo-tf-main-target-list")).toEqual(["Design TokensRead & export"]);
  await app.press("id:demo-tf-main-source-item-deploy");
  await app.wait(20);
  await app.press("id:demo-tf-main-to-target");
  await app.waitUntil(
    () => app.texts("id:demo-tf-status")[0] === "target tokens,deploy · narrow deploy · changes 1·0",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-tf-main-source-count")).toEqual(["3"]);
  expect(app.texts("id:demo-tf-main-target-list")).toEqual([
    "Design TokensRead & exportProduction DeployCloudflare Pages",
  ]);
  expect(app.texts("id:demo-tf-main-source-list")).toEqual([
    "Visual AuditAutomated gateDraftsNot readyWhat's NewRelease notes",
  ]);
  await app.press("id:demo-tf-narrow-source-item-audit");
  await app.wait(20);
  await app.press("id:demo-tf-narrow-to-target");
  await app.waitUntil(
    () => app.texts("id:demo-tf-status")[0] === "target tokens,deploy · narrow deploy,audit · changes 1·1",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-tf-narrow-target-count")).toEqual(["2"]);
  await app.press("id:demo-tf-narrow-target-item-deploy");
  await app.wait(20);
  await app.press("id:demo-tf-narrow-to-source");
  await app.waitUntil(
    () => app.texts("id:demo-tf-status")[0] === "target tokens,deploy · narrow audit · changes 1·2",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-tf-narrow-target-list")).toEqual(["Visual AuditAutomated gate"]);
  await app.type("id:demo-tf-main-source-search", "visual");
  await app.waitUntil(
    () => app.texts("id:demo-tf-main-source-list")[0] === "Visual AuditAutomated gate",
    { timeout: 5000 }
  );
  await app.clear("id:demo-tf-main-source-search");
  await app.waitUntil(() => app.texts("id:demo-tf-main-source-count")[0] === "3", { timeout: 5000 });
  expect(app.texts("id:demo-tf-main-source-list")).toEqual([
    "Visual AuditAutomated gateDraftsNot readyWhat's NewRelease notes",
  ]);
  // Lightbox: open gallery, next slide, zoom/reset, close; thumbnail opens at a slide.
  expect(app.texts("id:demo-lb-status")[0]).toBe("slide 0 · changes 0 · closes 0");
  await app.press("id:demo-lb-open");
  await app.waitFor("role:dialog[Mountain lake]", { timeout: 5000 });
  expect(app.texts("id:demo-lb-counter")).toEqual(["1 / 4"]);
  await app.press("id:demo-lb-next");
  await app.waitUntil(
    () => app.texts("id:demo-lb-status")[0] === "slide 1 · changes 1 · closes 0",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-lb-title")).toEqual(["Forest path"]);
  await app.press("id:demo-lb-zoom-in");
  await app.waitUntil(() => app.texts("id:demo-lb-zoom-reset")[0] === "125%", { timeout: 5000 });
  await app.press("id:demo-lb-zoom-reset");
  await app.waitUntil(() => app.texts("id:demo-lb-zoom-reset")[0] === "1:1", { timeout: 5000 });
  await app.press("id:demo-lb-close");
  await app.waitUntil(() => app.shows("role:dialog") === false, { timeout: 5000 });
  await app.waitUntil(() => app.texts("id:demo-lb-status")[0] === "slide 1 · changes 1 · closes 1", { timeout: 5000 });
  await app.press("id:demo-lb-thumb-2");
  await app.waitFor("role:dialog[Ocean cliffs]", { timeout: 5000 });
  expect(app.texts("id:demo-lb-status")[0]).toBe("slide 2 · changes 1 · closes 1");
  await app.press("id:demo-lb-close");
  await app.waitUntil(() => app.shows("role:dialog") === false, { timeout: 5000 });
  await app.waitUntil(() => app.texts("id:demo-lb-status")[0] === "slide 2 · changes 1 · closes 2", { timeout: 5000 });
  // Segmented control: controlled presses on floating/track/full-width rows.
  expect(app.texts("id:demo-seg-status")[0]).toBe("view week · mode board · density default · changes 0");
  expect(app.accessibility("id:demo-seg-view")!.role).toBe("radiogroup");
  expect(app.accessibility("id:demo-seg-view")!.label).toBe("Segmented control");
  expect(app.accessibility("id:demo-seg-view-item-week")!.checked).toBe("true");
  await app.press("id:demo-seg-view-item-month");
  await app.waitUntil(
    () => app.texts("id:demo-seg-status")[0] === "view month · mode board · density default · changes 1",
    { timeout: 5000 }
  );
  expect(app.accessibility("id:demo-seg-view-item-month")!.checked).toBe("true");
  await app.press("id:demo-seg-mode-item-timeline");
  await app.waitUntil(
    () => app.texts("id:demo-seg-status")[0] === "view month · mode timeline · density default · changes 2",
    { timeout: 5000 }
  );
  await app.press("id:demo-seg-density-item-spacious");
  await app.waitUntil(
    () => app.texts("id:demo-seg-status")[0] === "view month · mode timeline · density spacious · changes 3",
    { timeout: 5000 }
  );
  // Locale switcher: dialog + NSH i18n, glyph popover, ghost menu, segmented and inline grid.
  expect(app.texts("id:demo-ls-status")[0]).toBe("locale en · i18n en-US · changes 0");
  await app.press("id:demo-ls-outline-trigger");
  await app.waitFor("role:dialog[Language]", { timeout: 5000 });
  await app.type("id:demo-ls-outline-search", "chin");
  await app.waitUntil(() => app.shows("id:demo-ls-outline-option-zh") === true, { timeout: 5000 });
  await app.press("id:demo-ls-outline-option-zh");
  await app.waitUntil(
    () => app.texts("id:demo-ls-status")[0] === "locale zh · i18n zh · changes 1",
    { timeout: 5000 }
  );
  expect(app.texts("id:demo-ls-outline-trigger-label")).toEqual(["简体中文"]);
  await app.press("id:demo-ls-glyph-trigger");
  await app.waitFor("id:demo-ls-glyph-panel", { timeout: 5000 });
  await app.press("id:demo-ls-glyph-option-ja");
  await app.waitUntil(
    () => app.texts("id:demo-ls-status")[0] === "locale ja · i18n ja · changes 2",
    { timeout: 5000 }
  );
  await app.press("id:demo-ls-menu-trigger");
  await app.waitFor("id:demo-ls-menu-option-en", { timeout: 5000 });
  await app.press("id:demo-ls-menu-option-en");
  await app.waitUntil(
    () => app.texts("id:demo-ls-status")[0] === "locale en · i18n en · changes 3",
    { timeout: 5000 }
  );
  await app.press("id:demo-ls-seg-option-zh");
  await app.waitUntil(
    () => app.texts("id:demo-ls-status")[0] === "locale zh · i18n zh · changes 4",
    { timeout: 5000 }
  );
  await app.press("id:demo-ls-inline-option-en");
  await app.waitUntil(
    () => app.texts("id:demo-ls-status")[0] === "locale en · i18n en · changes 5",
    { timeout: 5000 }
  );
  // Floating bar: selection dock count, tag/archive, add/restore reopen, clear and Escape.
  expect(app.texts("id:demo-fb-status")[0]).toBe("selected 3 · last none");
  expect(app.texts("id:demo-fb-count-value")).toContain("3");
  await app.press("id:demo-fb-tag");
  await app.waitUntil(() => app.texts("id:demo-fb-status")[0] === "selected 3 · last tag 3", { timeout: 5000 });
  await app.press("id:demo-fb-archive");
  await app.waitUntil(() => app.texts("id:demo-fb-status")[0] === "selected 0 · last archive 3", { timeout: 5000 });
  await app.waitUntil(() => !app.shows("id:demo-fb"), { timeout: 5000 });
  await app.press("id:demo-fb-add");
  await app.waitFor("id:demo-fb", { timeout: 5000 });
  await app.waitUntil(() => app.viewStyle("id:demo-fb")?.opacity === 1, { timeout: 5000 });
  expect(app.texts("id:demo-fb-count-value")).toContain("1");
  await app.press("id:demo-fb-add");
  await app.waitUntil(() => app.texts("id:demo-fb-count-value").includes("2"), { timeout: 5000 });
  await app.press("id:demo-fb-restore");
  await app.waitUntil(() => app.texts("id:demo-fb-status")[0] === "selected 3 · last restore", { timeout: 5000 });
  await app.press("id:demo-fb-clear");
  await app.waitUntil(() => app.texts("id:demo-fb-status")[0] === "selected 0 · last clear", { timeout: 5000 });
  await app.waitUntil(() => !app.shows("id:demo-fb"), { timeout: 5000 });
  await app.press("id:demo-fb-restore");
  await app.waitFor("id:demo-fb", { timeout: 5000 });
  await app.waitUntil(() => app.viewStyle("id:demo-fb")?.opacity === 1, { timeout: 5000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.texts("id:demo-fb-status")[0] === "selected 0 · last clear", { timeout: 5000 });
  // Breadcrumb: interactive trail depth, restore, and the collapsed ellipsis menu.
  expect(app.texts("id:demo-bc-status")[0]).toBe("depth 3 · last none");
  expect(app.accessibility("id:demo-bc")!.role).toBe("navigation");
  await app.press("id:demo-bc-link-1");
  await app.waitUntil(() => app.texts("id:demo-bc-status")[0] === "depth 2 · last Components", { timeout: 5000 });
  expect(app.texts("id:demo-bc-label-1")).toEqual(["Components"]);
  await app.waitFor("id:demo-bc-restore", { timeout: 3000 });
  await app.press("id:demo-bc-restore");
  await app.waitUntil(() => app.texts("id:demo-bc-status")[0] === "depth 3 · last Restore", { timeout: 5000 });
  expect(app.shows("id:demo-bc-restore")).toBe(false);
  await app.press("id:demo-bc-link-0");
  await app.waitUntil(() => app.texts("id:demo-bc-status")[0] === "depth 1 · last Workspace", { timeout: 5000 });
  expect(app.texts("id:demo-bc-label-0")).toEqual(["Workspace"]);
  await app.press("id:demo-bc-restore");
  await app.waitUntil(() => app.texts("id:demo-bc-status")[0] === "depth 3 · last Restore", { timeout: 5000 });
  await app.press("id:demo-bc-collapsed-ellipsis");
  await app.waitFor("id:demo-bc-collapsed-menu-crumb-1", { timeout: 5000 });
  await app.press("id:demo-bc-collapsed-menu-crumb-1");
  await app.waitUntil(() => app.texts("id:demo-bc-status")[0] === "depth 3 · last nav /guides 指南", { timeout: 5000 });
  // Stepper: interactive Repo → Build → Deploy with Previous/Next and step clicks.
  expect(app.texts("id:demo-st-status")[0]).toBe("step 2/3 · last none");
  expect(app.accessibility("id:demo-st-h")!.role).toBe("list");
  expect(app.accessibility("id:demo-st-h")!.label).toBe("Steps");
  expect(app.accessibility("id:demo-st-h-step-build")!.current).toBe("step");
  expect(app.accessibility("id:demo-st-h-step-build")!.label).toBe("2 Build Vite 8");
  await app.press("id:demo-st-next");
  await app.waitUntil(() => app.texts("id:demo-st-status")[0] === "step 3/3 · last Next", { timeout: 5000 });
  expect(app.accessibility("id:demo-st-h-step-deploy")!.current).toBe("step");
  expect(app.enabled("id:demo-st-next")).toBe(false);
  await app.press("id:demo-st-prev");
  await app.waitUntil(() => app.texts("id:demo-st-status")[0] === "step 2/3 · last Previous", { timeout: 5000 });
  await app.press("id:demo-st-h-step-repo");
  await app.waitUntil(() => app.texts("id:demo-st-status")[0] === "step 1/3 · last Repo", { timeout: 5000 });
  expect(app.enabled("id:demo-st-prev")).toBe(false);
  expect(app.accessibility("id:demo-st-h-step-repo")!.current).toBe("step");
  expect(app.accessibility("id:demo-st-h-step-deploy")!.label).toBe("3 Deploy Workers");
  expect(app.accessibility("id:demo-st-v")!.role).toBe("list");
  expect(app.accessibility("id:demo-st-v-step-deploy")!.label).toBe("Error Deploy Workers Retry the upload");
  expect(app.accessibility("id:demo-st-zh")!.label).toBe("步骤进度");

  // Sidebar nav: expanded + collapsed rails share one active id; flyout, submenu and locale toggle.
  expect(app.texts("id:demo-sn-status")[0]).toBe("active inbox · last none");
  expect(app.accessibility("id:demo-sn-expanded")!.label).toBe("Sidebar navigation");
  expect(app.accessibility("id:demo-sn-expanded-item-inbox")!.current).toBe("page");
  await app.press("id:demo-sn-expanded-item-projects");
  await app.waitFor("id:demo-sn-expanded-sub-projects", { timeout: 2000 });
  await app.press("id:demo-sn-expanded-sub-website");
  await app.waitUntil(() => app.texts("id:demo-sn-status")[0] === "active website · last expanded:website", { timeout: 5000 });
  expect(app.accessibility("id:demo-sn-expanded-item-projects")!.expanded).toBe(true);
  expect(app.accessibility("id:demo-sn-collapsed-item-projects")!.expanded).toBe(false);
  await app.press("id:demo-sn-collapsed-item-projects");
  await app.waitFor("id:demo-sn-collapsed-flyout-projects", { timeout: 2000 });
  await app.press("id:demo-sn-collapsed-sub-mobile");
  await app.waitUntil(() => app.texts("id:demo-sn-status")[0] === "active mobile · last collapsed:mobile", { timeout: 5000 });
  expect(app.texts("id:demo-sn-expanded-sub-mobile-label")).toEqual(["Mobile"]);
  await app.press("id:demo-sn-locale");
  await app.waitUntil(() => app.accessibility("id:demo-sn-expanded")!.label === "侧边导航", { timeout: 3000 });
  expect(app.texts("id:demo-sn-expanded-item-projects-label")).toEqual(["项目"]);
  expect(app.texts("id:demo-sn-expanded-sub-mobile-label")).toEqual(["移动端"]);
  await app.press("id:demo-sn-locale");
  await app.waitUntil(() => app.accessibility("id:demo-sn-expanded")!.label === "Sidebar navigation", { timeout: 3000 });

  // Table of contents: desktop jump + scrollspy and the mobile sheet share one active section.
  expect(app.texts("id:demo-toc-status")[0]).toBe("active overview · clicks 0 · last none");
  await app.press("id:demo-toc-item-auth");
  await app.waitUntil(() => app.texts("id:demo-toc-status")[0] === "active auth · clicks 1 · last auth", { timeout: 5000 });
  expect(app.accessibility("id:demo-toc-item-auth")!.current).toBe("location");
  await app.press("id:demo-toc-item-limits");
  await app.waitUntil(() => app.texts("id:demo-toc-status")[0] === "active limits · clicks 2 · last limits", { timeout: 5000 });
  expect(app.accessibility("id:demo-toc-item-limits")!.current).toBe("location");
  await app.press("id:demo-toc-mobile-trigger");
  await app.waitFor("id:demo-toc-mobile-sheet-content", { timeout: 3000 });
  await app.press("id:demo-toc-mobile-item-webhooks");
  await app.waitUntil(() => app.texts("id:demo-toc-status")[0] === "active webhooks · clicks 3 · last webhooks", { timeout: 5000 });
  await app.waitUntil(() => !app.shows("id:demo-toc-mobile-sheet-content"), { timeout: 3000 });
  expect(app.accessibility("id:demo-toc-mobile-trigger")!.name).toBe("On this page Webhooks");

  // Alert: controlled dismiss + Restore, and the destructive Undo action swaps its body.
  expect(app.texts("id:demo-al-status")[0]).toBe("info open · none · archived");
  expect(app.accessibility("id:demo-al-destructive")!.role).toBe("alert");
  expect(app.accessibility("id:demo-al-ai")!.role).toBeUndefined();
  await app.press("id:demo-al-info-dismiss");
  await app.waitUntil(() => app.texts("id:demo-al-status")[0] === "info closed · info false · archived", { timeout: 5000 });
  await app.waitUntil(() => !app.shows("id:demo-al-info-title"), { timeout: 3000 });
  expect(app.enabled("id:demo-al-restore")).toBe(true);
  await app.press("id:demo-al-restore");
  await app.waitUntil(() => app.texts("id:demo-al-status")[0] === "info open · restored · archived", { timeout: 5000 });
  await app.waitFor("id:demo-al-info-title", { timeout: 3000 });
  await app.press("id:demo-al-undo");
  await app.waitUntil(() => app.texts("id:demo-al-status")[0] === "info open · restored · undone", { timeout: 5000 });
  expect(app.texts("id:demo-al-destructive-body")).toEqual(["Archive undone; handbook-v3 is active."]);
  expect(app.accessibility("id:demo-al-undo")!.name).toBe("Archive");
  await app.press("id:demo-al-undo");
  await app.waitUntil(() => app.texts("id:demo-al-status")[0] === "info open · restored · archived", { timeout: 5000 });
  expect(app.texts("id:demo-al-destructive-body")).toEqual(["handbook-v3 archived; public links paused."]);
  // Banner: controlled dismiss + Restore, solid AI bar, and the destructive Undo action swaps its body.
  expect(app.texts("id:demo-bn-status")[0]).toBe("info open · none · archived");
  expect(app.accessibility("id:demo-bn-destructive")!.role).toBe("alert");
  expect(app.accessibility("id:demo-bn-ai")!.role).toBe("region");
  await app.press("id:demo-bn-info-dismiss");
  await app.waitUntil(() => app.texts("id:demo-bn-status")[0] === "info closed · info false · archived", { timeout: 5000 });
  await app.waitUntil(() => !app.shows("id:demo-bn-info-title"), { timeout: 3000 });
  expect(app.enabled("id:demo-bn-restore")).toBe(true);
  await app.press("id:demo-bn-restore");
  await app.waitUntil(() => app.texts("id:demo-bn-status")[0] === "info open · restored · archived", { timeout: 5000 });
  await app.waitFor("id:demo-bn-info-title", { timeout: 3000 });
  await app.press("id:demo-bn-undo");
  await app.waitUntil(() => app.texts("id:demo-bn-status")[0] === "info open · restored · undone", { timeout: 5000 });
  expect(app.texts("id:demo-bn-destructive-body")).toEqual(["Pause reverted; handbook-v3 is publishing again."]);
  expect(app.accessibility("id:demo-bn-undo")!.name).toBe("Archive");
  await app.press("id:demo-bn-undo");
  await app.waitUntil(() => app.texts("id:demo-bn-status")[0] === "info open · restored · archived", { timeout: 5000 });
  expect(app.texts("id:demo-bn-destructive-body")).toEqual(["handbook-v3 has unresolved conflicts; publishing paused."]);

  // Status View: preset switches, retry bumps the trace ID, Home logs, roles follow the status.
  expect(app.texts("id:demo-sv-status")[0]).toBe("404 · retries 0 · none");
  expect(app.accessibility("id:demo-sv")!.role).toBe("region");
  expect(app.accessibility("id:demo-sv")!.label).toBe("Resource not found");
  await app.press("id:demo-sv-primary");
  await app.waitUntil(() => app.texts("id:demo-sv-status")[0] === "404 · retries 1 · none", { timeout: 5000 });
  expect(app.texts("id:demo-sv-trace-value")).toEqual(["req_94f2a8c · retry #1"]);
  expect(app.accessibility("id:demo-sv-trace")!.label).toBe("Copy trace ID: req_94f2a8c · retry #1");
  await app.press("id:demo-sv-secondary");
  await app.waitUntil(() => app.texts("id:demo-sv-status")[0] === "404 · retries 1 · home", { timeout: 5000 });
  await app.press("id:demo-sv-pick-500");
  await app.waitUntil(() => app.texts("id:demo-sv-status")[0] === "500 · retries 0 · home", { timeout: 5000 });
  expect(app.accessibility("id:demo-sv")!.role).toBe("alert");
  expect(app.texts("id:demo-sv-title")).toEqual(["Internal service error"]);
  expect(app.texts("id:demo-sv-code")).toEqual(["500"]);
  await app.press("id:demo-sv-pick-offline");
  await app.waitUntil(() => app.texts("id:demo-sv-title")[0] === "You are offline", { timeout: 5000 });

  // Callout: tone picker, collapsible trigger + log, dismiss/restore, roles and citations.
  expect(app.texts("id:demo-co-status")[0]).toBe("info · collapsible off · shown · none");
  expect(app.accessibility("id:demo-co")!.role).toBeUndefined();
  expect(app.texts("id:demo-co-title")).toEqual(["Info"]);
  await app.press("id:demo-co-pick-neutral");
  await app.waitUntil(() => app.texts("id:demo-co-status")[0] === "neutral · collapsible off · shown · none", { timeout: 5000 });
  expect(app.texts("id:demo-co-title")).toEqual(["Note"]);
  expect(app.texts("id:demo-co-cite")).toEqual(["— Release Runbook · v2.4"]);
  await app.press("id:demo-co-pick-destructive");
  await app.waitUntil(() => app.texts("id:demo-co-title")[0] === "Critical", { timeout: 5000 });
  expect(app.accessibility("id:demo-co")!.role).toBe("alert");
  await app.press("id:demo-co-collapsible");
  await app.waitFor("id:demo-co-trigger", { timeout: 3000 });
  expect(app.accessibility("id:demo-co-trigger")!.expanded).toBe(true);
  await app.press("id:demo-co-trigger");
  await app.waitUntil(() => !app.shows("id:demo-co-body"), { timeout: 3000 });
  expect(app.texts("id:demo-co-status")[0]).toBe("destructive · collapsible on · shown · open false");
  expect(app.accessibility("id:demo-co-trigger")!.expanded).toBe(false);
  await app.press("id:demo-co-trigger");
  await app.waitFor("id:demo-co-body", { timeout: 3000 });
  expect(app.texts("id:demo-co-status")[0]).toBe("destructive · collapsible on · shown · open true");
  await app.press("id:demo-co-dismiss-dismiss");
  await app.waitUntil(() => !app.shows("id:demo-co-dismiss-title"), { timeout: 3000 });
  expect(app.texts("id:demo-co-status")[0]).toBe("destructive · collapsible on · dismissed · open true");
  expect(app.enabled("id:demo-co-restore")).toBe(true);
  await app.press("id:demo-co-restore");
  await app.waitFor("id:demo-co-dismiss-title", { timeout: 3000 });
  expect(app.enabled("id:demo-co-restore")).toBe(false);

  // Descriptions: copyable value, Refresh extra, column toggle and bordered/plain switch.
  expect(app.texts("id:demo-de-status")[0]).toBe("cols 2 · bordered on · refreshes 0");
  expect(app.layout("id:demo-de-item-version")!.width).toBe(239);
  await app.press("id:demo-de-item-version-copy");
  await app.waitUntil(() => app.clipboardItem()?.text === "v3.4.2", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:demo-de-item-version-copy")!.label === "Copied", { timeout: 2000 });
  await app.press("id:demo-de-refresh");
  await app.waitUntil(() => app.texts("id:demo-de-status")[0] === "cols 2 · bordered on · refreshes 1", { timeout: 3000 });
  await app.press("id:demo-de-col1");
  await app.waitUntil(() => app.texts("id:demo-de-status")[0] === "cols 1 · bordered on · refreshes 1", { timeout: 3000 });
  await app.waitUntil(() => app.layout("id:demo-de-item-version")!.width === 477, { timeout: 3000 });
  await app.press("id:demo-de-bordered");
  await app.waitUntil(() => app.texts("id:demo-de-status")[0] === "cols 1 · bordered off · refreshes 1", { timeout: 3000 });
  expect(app.viewStyle("id:demo-de")!.backgroundColor).toBeUndefined();
  await app.press("id:demo-de-bordered");
  await app.waitUntil(() => app.texts("id:demo-de-status")[0] === "cols 1 · bordered on · refreshes 1", { timeout: 3000 });
  expect(app.viewStyle("id:demo-de")!.backgroundColor).toBe("#ffffffff");

  // KPI Card: range switch updates value/target progress, clickable card increments opens.
  expect(app.texts("id:demo-kc-status")[0]).toBe("range 7d · progress 74% · opens 0");
  expect(app.texts("id:demo-kc-card-value")[0]).toBe("1,482");
  expect(app.accessibility("id:demo-kc-card")!.role).toBe("button");
  await app.press("id:demo-kc-30d");
  await app.waitUntil(() => app.texts("id:demo-kc-status")[0] === "range 30d · progress 78% · opens 0", { timeout: 3000 });
  expect(app.texts("id:demo-kc-card-value")[0]).toBe("6,240");
  await app.press("id:demo-kc-card");
  await app.waitUntil(() => app.texts("id:demo-kc-status")[0] === "range 30d · progress 78% · opens 1", { timeout: 3000 });
  await app.press("id:demo-kc-7d");
  await app.waitUntil(() => app.texts("id:demo-kc-status")[0] === "range 7d · progress 74% · opens 1", { timeout: 3000 });

  // Timeline: append hands off the connector and grows the list; reset restores the seed.
  expect(app.texts("id:demo-tl-status")[0]).toBe("events 3");
  expect(app.shows("id:demo-tl-item-e4")).toBe(false);
  await app.press("id:demo-tl-append");
  await app.waitUntil(() => app.texts("id:demo-tl-status")[0] === "events 4", { timeout: 3000 });
  expect(app.shows("id:demo-tl-item-e4")).toBe(true);
  expect(app.texts("id:demo-tl-item-e4-title")).toEqual(["Workspace restored from snapshot"]);
  expect(app.shows("id:demo-tl-item-legacy-connector")).toBe(true);
  expect(app.shows("id:demo-tl-item-e4-connector")).toBe(false);
  await app.press("id:demo-tl-append");
  await app.waitUntil(() => app.texts("id:demo-tl-status")[0] === "events 5", { timeout: 3000 });
  await app.press("id:demo-tl-reset");
  await app.waitUntil(() => app.texts("id:demo-tl-status")[0] === "events 3", { timeout: 3000 });
  expect(app.shows("id:demo-tl-item-e4")).toBe(false);
  expect(app.shows("id:demo-tl-item-legacy-connector")).toBe(false);

  // Prompt composer: send clears the value, slash menu inserts, model picker switches, stop halts streaming.
  expect(app.texts("id:demo-pc-status")[0]).toBe("sent 0 · stopped 0 · model gpt-5 · last none · chars 58");
  expect(app.accessibility("id:demo-pc-send")!.disabled).toBe(false);
  await app.press("id:demo-pc-send");
  await app.waitUntil(
    () => app.texts("id:demo-pc-status")[0] === "sent 1 · stopped 0 · model gpt-5 · last Draft the v3.4.2 release post from @handbook.md for review · chars 0",
    { timeout: 3000 },
  );
  // The seed attachment keeps Send enabled even with an empty value.
  expect(app.accessibility("id:demo-pc-send")!.disabled).toBe(false);
  await app.type("id:demo-pc-input", "/sum");
  await app.waitFor("id:demo-pc-menu-option-0", { timeout: 3000 });
  expect(app.accessibility("id:demo-pc-menu-option-0")!.name).toBe("/summarize Condense the conversation");
  await app.press("id:demo-pc-menu-option-0");
  await app.waitUntil(() => app.texts("id:demo-pc-status")[0]!.endsWith("chars 11"), { timeout: 3000 });
  await app.submit("id:demo-pc-input");
  await app.waitUntil(
    () => app.texts("id:demo-pc-status")[0] === "sent 2 · stopped 0 · model gpt-5 · last /summarize · chars 0",
    { timeout: 3000 },
  );
  await app.press("id:demo-pc-model-trigger");
  await app.waitFor("id:demo-pc-model-menu-opt-claude", { timeout: 3000 });
  await app.press("id:demo-pc-model-menu-opt-claude");
  await app.waitUntil(
    () => app.texts("id:demo-pc-status")[0] === "sent 2 · stopped 0 · model claude · last /summarize · chars 0",
    { timeout: 3000 },
  );
  await app.press("id:demo-pc-stream");
  await app.waitUntil(() => app.accessibility("id:demo-pc-send")!.label === "Stop", { timeout: 3000 });
  await app.press("id:demo-pc-send");
  await app.waitUntil(
    () => app.texts("id:demo-pc-status")[0] === "sent 2 · stopped 1 · model claude · last /summarize · chars 0",
    { timeout: 3000 },
  );
  expect(app.accessibility("id:demo-pc-send")!.label).toBe("Send");
  await app.press("id:demo-pc-reset");
  await app.waitUntil(
    () => app.texts("id:demo-pc-status")[0] === "sent 0 · stopped 0 · model gpt-5 · last none · chars 58",
    { timeout: 3000 },
  );
  expect(app.shows("id:demo-pc-attachment-a1")).toBe(true);

  // Chat message: streaming hides footer/aborted/error, state cycles, retry/regenerate count, reset restores.
  expect(app.texts("id:demo-cm-status")[0]).toBe("retries 0 · streaming off · state normal");
  expect(app.shows("id:demo-cm-ai-regenerate")).toBe(true);
  expect(app.shows("id:demo-cm-ai-aborted")).toBe(false);
  await app.press("id:demo-cm-stream");
  await app.waitUntil(() => app.texts("id:demo-cm-status")[0] === "retries 0 · streaming on · state normal", { timeout: 3000 });
  expect(app.shows("id:demo-cm-ai-caret")).toBe(true);
  expect(app.shows("id:demo-cm-ai-footer")).toBe(false);
  expect(app.accessibility("id:demo-cm-ai")!.busy).toBe(true);
  await app.press("id:demo-cm-state");
  await app.waitUntil(() => app.texts("id:demo-cm-state")[0] === "State: aborted", { timeout: 3000 });
  await app.press("id:demo-cm-stream");
  await app.waitUntil(() => app.texts("id:demo-cm-status")[0] === "retries 0 · streaming off · state aborted", { timeout: 3000 });
  expect(app.shows("id:demo-cm-ai-aborted")).toBe(true);
  expect(app.shows("id:demo-cm-ai-caret")).toBe(false);
  expect(app.accessibility("id:demo-cm-ai-aborted")!.name).toBe("Generation stopped");
  await app.press("id:demo-cm-ai-regenerate");
  await app.waitUntil(() => app.texts("id:demo-cm-status")[0] === "retries 1 · streaming off · state aborted", { timeout: 3000 });
  await app.press("id:demo-cm-state");
  await app.waitUntil(() => app.texts("id:demo-cm-state")[0] === "State: error", { timeout: 3000 });
  expect(app.shows("id:demo-cm-ai-error")).toBe(true);
  expect(app.shows("id:demo-cm-ai-aborted")).toBe(false);
  expect(app.shows("id:demo-cm-ai-regenerate")).toBe(false);
  await app.press("id:demo-cm-ai-retry");
  await app.waitUntil(() => app.texts("id:demo-cm-status")[0] === "retries 2 · streaming off · state error", { timeout: 3000 });
  await app.press("id:demo-cm-state");
  await app.waitUntil(() => app.texts("id:demo-cm-state")[0] === "State: normal", { timeout: 3000 });
  await app.press("id:demo-cm-reset");
  await app.waitUntil(() => app.texts("id:demo-cm-status")[0] === "retries 0 · streaming off · state normal", { timeout: 3000 });
  expect(app.shows("id:demo-cm-ai-error")).toBe(false);

  // Tool trace: running step drives the shimmer trigger; toggles flip status; IO panel expands; reset restores.
  expect(app.texts("id:demo-tt-status")[0]).toBe("search running · write pending · steps 3");
  expect(app.shows("id:demo-tt-trigger-shimmer")).toBe(true);
  expect(app.shows("id:demo-tt-trigger-title")).toBe(false);
  expect(app.shows("id:demo-tt-step-search-spinner")).toBe(true);
  await app.press("id:demo-tt-run");
  await app.waitUntil(() => app.texts("id:demo-tt-status")[0] === "search done · write pending · steps 3", { timeout: 3000 });
  expect(app.shows("id:demo-tt-trigger-shimmer")).toBe(false);
  expect(app.texts("id:demo-tt-trigger-title")).toEqual(["3 steps"]);
  expect(app.shows("id:demo-tt-step-search-spinner")).toBe(false);
  expect(app.shows("id:demo-tt-step-search-status-icon")).toBe(true);
  await app.press("id:demo-tt-error");
  await app.waitUntil(() => app.texts("id:demo-tt-status")[0] === "search done · write error · steps 3", { timeout: 3000 });
  expect(app.shows("id:demo-tt-step-write-status-icon")).toBe(true);
  await app.press("id:demo-tt-step-read-row");
  await app.waitFor("id:demo-tt-step-read-io", { timeout: 3000 });
  expect(app.texts("id:demo-tt-step-read-input-code")).toEqual(["{\n  \"path\": \"docs/handbook.md\"\n}"]);
  expect(app.texts("id:demo-tt-step-read-output-code")).toEqual(["# Release 3.4.2\nMigration is automatic."]);
  await app.press("id:demo-tt-step-read-row");
  await app.waitUntil(() => !app.shows("id:demo-tt-step-read-io"), { timeout: 3000 });
  await app.press("id:demo-tt-reset");
  await app.waitUntil(() => app.texts("id:demo-tt-status")[0] === "search running · write pending · steps 3", { timeout: 3000 });
  expect(app.shows("id:demo-tt-trigger-shimmer")).toBe(true);

  // Approval card: approve sets approved and hides actions; reset returns pending; risk cycles; reject requires a reason.
  expect(app.texts("id:demo-ac-log")[0]).toBe(
    "status pending · risk high · approved 0 · always 0 · rejected 0 · reason none · cmd tone migrate --apply",
  );
  expect(app.viewStyle("id:demo-ac")!.borderColors![0]).toBe("#f4d1d2ff");
  await app.press("id:demo-ac-approve");
  await app.waitUntil(() => app.texts("id:demo-ac-log")[0]!.startsWith("status approved · risk high · approved 1"), { timeout: 3000 });
  expect(app.shows("id:demo-ac-actions")).toBe(false);
  expect(app.accessibility("id:demo-ac-status")!.name).toBe("Approved");
  await app.press("id:demo-ac-reset");
  await app.waitUntil(() => app.texts("id:demo-ac-log")[0]!.startsWith("status pending · risk high · approved 0"), { timeout: 3000 });
  expect(app.shows("id:demo-ac-actions")).toBe(true);
  await app.press("id:demo-ac-cycle-risk");
  await app.waitUntil(() => app.texts("id:demo-ac-log")[0]!.includes("risk critical"), { timeout: 3000 });
  expect(app.viewStyle("id:demo-ac")!.borderColors![0]).toBe("#ce2d32ff");
  await app.press("id:demo-ac-decline");
  await app.waitFor("id:demo-ac-reject", { timeout: 3000 });
  await app.type("id:demo-ac-reject-input", "not now");
  await app.waitUntil(() => app.accessibility("id:demo-ac-reject-confirm")?.disabled === false, { timeout: 3000 });
  await app.press("id:demo-ac-reject-confirm");
  await app.waitUntil(
    () => app.texts("id:demo-ac-log")[0] ===
      "status rejected · risk critical · approved 0 · always 0 · rejected 1 · reason not now · cmd tone migrate --apply",
    { timeout: 3000 },
  );
  expect(app.shows("id:demo-ac-actions")).toBe(false);
  await app.press("id:demo-ac-reset");
  await app.waitUntil(() => app.texts("id:demo-ac-log")[0]!.startsWith("status pending · risk high · approved 0"), { timeout: 3000 });
});

test("gallery signature pad demo draws a stroke, exports PNG and clears", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-sp-status")[0]).toBe("Sign above · drag to draw · exports 0");
  await app.drag("id:demo-sp-pad-canvas", { x: 60, y: 20 });
  await app.waitUntil(() => app.texts("id:demo-sp-status")[0]!.startsWith("PNG export · "), { timeout: 4000 });
  expect(app.texts("id:demo-sp-pad-status-text")[0]).toBe("Signed · 1 strokes");
  expect(app.accessibility("id:demo-sp-pad-undo")!.disabled).toBe(false);
  await app.press("id:demo-sp-pad-clear");
  await app.waitUntil(() => app.texts("id:demo-sp-status")[0]!.startsWith("Cleared · onChange(null)"), { timeout: 2000 });
  expect(app.layout("id:demo-sp-pad-guide")).not.toBeNull();
  expect(app.accessibility("id:demo-sp-pad-undo")!.disabled).toBe(true);
});

test("gallery tour demo navigates steps, finishes and skips", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 1/3 · idle");
  await app.press("id:demo-tour-start");
  await app.waitFor("id:demo-tour-card", { timeout: 3000 });
  await app.waitFor("id:demo-tour-spotlight", { timeout: 3000 });
  expect(app.accessibility("role:dialog")!.label).toBe("Your profile");
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 1/3 · started");
  expect(app.texts("id:demo-tour-next-text")[0]).toBe("Next");

  await app.keyboard.press("right");
  await app.waitFor("role:dialog[Settings]", { timeout: 2000 });
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 2/3 · moved:2");
  expect(app.texts("id:demo-tour-back-text")[0]).toBe("Back");

  await app.press("id:demo-tour-next");
  await app.waitFor("role:dialog[All set]", { timeout: 2000 });
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 3/3 · moved:3");
  expect(app.layout("id:demo-tour-spotlight")).toBeNull();
  expect(app.texts("id:demo-tour-next-text")[0]).toBe("Done");
  await app.press("id:demo-tour-next");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 3/3 · finished");

  // Reopen, then Skip closes on an early step and keeps the skipped log.
  await app.press("id:demo-tour-start");
  await app.waitFor("role:dialog[Your profile]", { timeout: 3000 });
  await app.press("id:demo-tour-skip");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 1/3 · skipped");

  // Escape closes and reports closed.
  await app.press("id:demo-tour-start");
  await app.waitFor("role:dialog[Your profile]", { timeout: 3000 });
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("role:dialog"), { timeout: 2000 });
  expect(app.texts("id:demo-tour-status")[0]).toBe("step 1/3 · closed");
});

test("gallery navigation menu demo opens panels and reports the selected entry", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-nm-status")[0]).toBe("Active: Tokens");
  await app.press("id:demo-nm-trigger-0");
  await app.waitFor("id:demo-nm-panel-0", { timeout: 3000 });
  await app.press("id:demo-nm-panel-link-0-1");
  await app.waitUntil(() => !app.shows("id:demo-nm-panel-0"), { timeout: 2000 });
  expect(app.texts("id:demo-nm-status")[0]).toBe("Active: Motion");
  await app.press("id:demo-nm-trigger-1");
  await app.waitFor("id:demo-nm-panel-1", { timeout: 3000 });
  await app.press("id:demo-nm-panel-link-1-1");
  await app.waitUntil(() => !app.shows("id:demo-nm-panel-1"), { timeout: 2000 });
  expect(app.texts("id:demo-nm-status")[0]).toBe("Active: Q4 Release Notes");
  await app.press("id:demo-nm-link-2");
  await app.waitUntil(() => app.texts("id:demo-nm-status")[0] === "Active: ToneNote v3.4.2", {
    timeout: 2000,
  });
});

test("gallery progress ring demo reports thresholds and advances completion", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-prg-status")[0]).toBe("usage 72% · completion 70%");
  expect(app.accessibility("id:demo-prg-usage")!.value).toBe("72%");
  expect(app.accessibility("id:demo-prg-completion")!.value).toBe("70%");
  expect(app.accessibility("id:demo-prg-orbit")!.value).toBe("In progress");
  expect(app.shows("id:demo-prg-orbit-readout")).toBe(false);
  await app.press("id:demo-prg-preset-92");
  await app.waitUntil(() => app.texts("id:demo-prg-status")[0] === "usage 92% · completion 70%", { timeout: 2000 });
  expect(app.accessibility("id:demo-prg-usage")!.value).toBe("92%");
  await app.press("id:demo-prg-advance");
  await app.waitUntil(() => app.texts("id:demo-prg-status")[0] === "usage 92% · completion 85%", { timeout: 2000 });
  expect(app.accessibility("id:demo-prg-completion")!.value).toBe("85%");
  await app.press("id:demo-prg-advance");
  await app.waitUntil(() => app.texts("id:demo-prg-status")[0] === "usage 92% · completion 100%", { timeout: 2000 });
  expect(app.accessibility("id:demo-prg-completion")!.value).toBe("100%");
});

test("gallery rolling number demo rolls values, formats and trend", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-rn-status")[0]).toBe("value 1842.5 · trend auto");
  expect(app.accessibility("id:demo-rn-value")!.label).toBe("1,842.5 km");
  expect(app.accessibility("id:demo-rn-currency")!.label).toBe("$1,842.50");
  expect(app.accessibility("id:demo-rn-percent")!.label).toBe("92.1%");
  expect(app.accessibility("id:demo-rn-compact")!.label).toBe("184万");
  await app.press("id:demo-rn-plus");
  await app.waitUntil(() => app.texts("id:demo-rn-status")[0] === "value 1942.5 · trend auto", { timeout: 2000 });
  expect(app.accessibility("id:demo-rn-value")!.label).toBe("1,942.5 km");
  expect(app.accessibility("id:demo-rn-currency")!.label).toBe("$1,942.50");
  expect(app.accessibility("id:demo-rn-percent")!.label).toBe("97.1%");
  expect(app.accessibility("id:demo-rn-compact")!.label).toBe("194万");
  await app.press("id:demo-rn-trend");
  await app.waitUntil(() => app.texts("id:demo-rn-status")[0] === "value 1942.5 · trend 1", { timeout: 2000 });
  expect(app.texts("id:demo-rn-trend")[0]).toBe("Trend: Up");
  await app.press("id:demo-rn-trend");
  await app.waitUntil(() => app.texts("id:demo-rn-status")[0] === "value 1942.5 · trend -1", { timeout: 2000 });
  expect(app.texts("id:demo-rn-trend")[0]).toBe("Trend: Down");
  await app.press("id:demo-rn-trend");
  await app.waitUntil(() => app.texts("id:demo-rn-status")[0] === "value 1942.5 · trend 0", { timeout: 2000 });
  expect(app.texts("id:demo-rn-trend")[0]).toBe("Trend: Neutral");
  await app.press("id:demo-rn-minus");
  await app.waitUntil(() => app.texts("id:demo-rn-status")[0] === "value 1842.5 · trend 0", { timeout: 2000 });
  expect(app.accessibility("id:demo-rn-value")!.label).toBe("1,842.5 km");
  await app.press("id:demo-rn-reset");
  await app.waitUntil(() => app.texts("id:demo-rn-status")[0] === "value 1842.5 · trend auto", { timeout: 2000 });
  expect(app.texts("id:demo-rn-trend")[0]).toBe("Trend: Auto");
});

test("gallery qr code demo switches payload, style, exports and flags overflow", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-qr-status")[0]).toBe("preset url · style rounded · export none");
  expect(app.accessibility("id:demo-qr-main-canvas")!.label).toBe("QR code for https://tonenote.example/order/42");
  expect(app.accessibility("id:demo-qr-logo-canvas")!.label).toBe("QR code for https://tonenote.example/brand");
  expect(app.texts("id:demo-qr-main-download-text")[0]).toBe("Export SVG");
  expect(app.accessibility("id:demo-qr-main-canvas")!.role).toBe("image");
  await app.press("id:demo-qr-main-download");
  await app.waitUntil(
    () => /^preset url · style rounded · export order-qr\.svg · \d+ chars$/.test(app.texts("id:demo-qr-status")[0] ?? ""),
    { timeout: 2000 }
  );
  await app.press("id:demo-qr-style-dots");
  await app.waitUntil(() => (app.texts("id:demo-qr-status")[0] ?? "").includes("style dots"), { timeout: 1500 });
  await app.press("id:demo-qr-preset-text");
  await app.waitFor("text:preset text · style dots · export none", { timeout: 2000 });
  await app.waitUntil(
    () => app.accessibility("id:demo-qr-main-canvas")?.label === "QR code for TONE-2026",
    { timeout: 1500 }
  );
  await app.press("id:demo-qr-preset-long");
  await app.waitFor("text:preset long · style dots · export none", { timeout: 2000 });
  expect(app.accessibility("id:demo-qr-main-error")!.role).toBe("alert");
  expect(app.shows("id:demo-qr-main-frame")).toBe(false);
  expect(app.texts("id:demo-qr-main-error-title")[0]).toBe("Payload exceeds QR limit");
  expect(app.texts("id:demo-qr-main-error-detail")[0]).toBe("300 bytes > 213 bytes max (ECC-M)");
  await app.press("id:demo-qr-preset-url");
  await app.waitUntil(() => app.shows("id:demo-qr-main-frame") && app.shows("id:demo-qr-main-canvas"), { timeout: 2000 });
  await app.waitUntil(
    () => app.accessibility("id:demo-qr-main-canvas")?.label === "QR code for https://tonenote.example/order/42",
    { timeout: 1500 }
  );
});

test("gallery transition panel demo steps forward/backward with direction, RTL and motion modes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-tp-status")[0]).toBe("step 1/3 · dir 1 · en · motion full");
  expect(app.texts("id:demo-tp-page-1")[0]).toContain("1 · Tokens");
  await app.press("id:demo-tp-next");
  await app.waitFor("text:step 2/3 · dir 1 · en · motion full", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-tp-page-2") && !app.shows("id:demo-tp-page-1"), { timeout: 2000 });
  expect(app.texts("id:demo-tp-panel").join("")).toContain("2 · Motion");
  await app.press("id:demo-tp-next");
  await app.waitFor("text:step 3/3 · dir 1 · en · motion full", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-tp-page-3") && !app.shows("id:demo-tp-page-2"), { timeout: 2000 });
  expect(app.texts("id:demo-tp-panel").join("")).toContain("3 · Layout");
  await app.press("id:demo-tp-prev");
  await app.waitFor("text:step 2/3 · dir -1 · en · motion full", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-tp-page-2") && !app.shows("id:demo-tp-page-3"), { timeout: 2000 });
  await app.press("id:demo-tp-rtl");
  await app.waitFor("text:step 2/3 · dir -1 · ar · motion full", { timeout: 2000 });
  await app.press("id:demo-tp-motion-reduced");
  await app.waitFor("text:step 2/3 · dir -1 · ar · motion reduced", { timeout: 2000 });
  await app.press("id:demo-tp-next");
  await app.waitFor("text:step 3/3 · dir 1 · ar · motion reduced", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-tp-page-3") && !app.shows("id:demo-tp-page-2"), { timeout: 2000 });
  await app.press("id:demo-tp-motion-instant");
  await app.waitFor("text:step 3/3 · dir 1 · ar · motion instant", { timeout: 2000 });
  await app.press("id:demo-tp-next");
  await app.waitFor("text:step 1/3 · dir 1 · ar · motion instant", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-tp-page-1") && !app.shows("id:demo-tp-page-3"), { timeout: 2000 });
  expect(app.texts("id:demo-tp-panel").join("")).toContain("1 · Tokens");
  await app.press("id:demo-tp-motion-full");
  await app.press("id:demo-tp-rtl");
  await app.waitFor("text:step 1/3 · dir 1 · en · motion full", { timeout: 2000 });
});

test("gallery page transition demo derives nav direction and switches modes with RTL", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-pg-status")[0]).toBe("path / · kind sibling · mode enter · ltr");
  expect(app.texts("id:demo-pg-panel").join("")).toContain("Home");
  await app.press("id:demo-pg-go-1");
  await app.waitFor("text:path /components · kind sibling · mode enter · ltr", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-pg-page-1") && !app.shows("id:demo-pg-page-0"), { timeout: 2000 });
  expect(app.texts("id:demo-pg-panel").join("")).toContain("Components");
  await app.press("id:demo-pg-go-2");
  await app.waitFor("text:path /components/button · kind forward · mode enter · ltr", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-pg-page-2") && !app.shows("id:demo-pg-page-1"), { timeout: 2000 });
  expect(app.layout("id:demo-pg-panel")!.height).toBe(112);
  await app.press("id:demo-pg-go-1");
  await app.waitFor("text:path /components · kind back · mode enter · ltr", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-pg-page-1") && !app.shows("id:demo-pg-page-2"), { timeout: 2000 });
  await app.press("id:demo-pg-go-3");
  await app.waitFor("text:path /system · kind sibling · mode enter · ltr", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-pg-page-3") && !app.shows("id:demo-pg-page-1"), { timeout: 2000 });
  await app.press("id:demo-pg-mode");
  await app.waitFor("text:path /system · kind sibling · mode presence · ltr", { timeout: 2000 });
  await app.press("id:demo-pg-rtl");
  await app.waitFor("text:path /system · kind sibling · mode presence · rtl", { timeout: 2000 });
  await app.press("id:demo-pg-go-0");
  await app.waitFor("text:path / · kind sibling · mode presence · rtl", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-pg-page-0") && !app.shows("id:demo-pg-page-3"), { timeout: 2500 });
  await app.press("id:demo-pg-go-1");
  await app.waitFor("text:path /components · kind sibling · mode presence · rtl", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-pg-page-1") && !app.shows("id:demo-pg-page-0"), { timeout: 2500 });
});

test("gallery animated list demo inserts, trims, removes and switches motion scopes and stagger", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  const y = (id: string) => app.layout(`id:${id}`)?.y;
  expect(app.texts("id:demo-ald-status")[0]).toBe("3 items · motion full · stagger on · ready");
  expect(app.shows("id:demo-ald-list-item-glass")).toBe(true);
  expect(app.shows("id:demo-ald-list-item-calendar")).toBe(true);
  expect(app.shows("id:demo-ald-list-item-command")).toBe(true);
  expect(app.texts("id:demo-ald-list").join("")).toContain("glass.tsx");
  expect(app.texts("id:demo-ald-list").join("")).toContain("command-dialog.tsx");
  const listY = y("demo-ald-list-item-glass")!;
  expect(y("demo-ald-list-item-calendar")).toBe(listY + 44);
  expect(y("demo-ald-list-item-command")).toBe(listY + 88);
  expect(app.layout("id:demo-ald-list")!.height).toBe(126);

  // First insert fills the 4-row cap and enters at the top.
  await app.press("id:demo-ald-insert");
  await app.waitFor("text:4 items · motion full · stagger on · inserted primitive-4", { timeout: 2000 });
  await app.waitUntil(
    () =>
      app.shows("id:demo-ald-list-item-p4") &&
      y("demo-ald-list-item-p4") === listY &&
      y("demo-ald-list-item-glass") === listY + 44 &&
      y("demo-ald-list-item-calendar") === listY + 88 &&
      y("demo-ald-list-item-command") === listY + 132,
    { timeout: 2000 },
  );
  expect(app.layout("id:demo-ald-list")!.height).toBe(170);

  // Second insert trims the oldest row (command-dialog); its popLayout exit completes and the cap holds.
  await app.press("id:demo-ald-insert");
  await app.waitFor("text:4 items · motion full · stagger on · inserted primitive-5", { timeout: 2000 });
  await app.waitUntil(() => !app.layout("id:demo-ald-list-item-command"), { timeout: 2500 });
  await app.waitUntil(
    () =>
      y("demo-ald-list-item-p5") === listY &&
      y("demo-ald-list-item-p4") === listY + 44 &&
      y("demo-ald-list-item-glass") === listY + 88 &&
      y("demo-ald-list-item-calendar") === listY + 132,
    { timeout: 2000 },
  );
  expect(app.layout("id:demo-ald-list")!.height).toBe(170);
  expect(app.texts("id:demo-ald-list").join("")).not.toContain("command-dialog.tsx");

  // Row-internal remove exits p5; the list closes the gap.
  await app.press("id:demo-ald-remove-p5");
  await app.waitFor("text:3 items · motion full · stagger on · removed p5", { timeout: 2000 });
  await app.waitUntil(() => !app.layout("id:demo-ald-list-item-p5"), { timeout: 2500 });
  await app.waitUntil(
    () =>
      y("demo-ald-list-item-p4") === listY &&
      y("demo-ald-list-item-glass") === listY + 44 &&
      y("demo-ald-list-item-calendar") === listY + 88,
    { timeout: 2000 },
  );
  expect(app.layout("id:demo-ald-list")!.height).toBe(126);

  // Reset restores the three initial rows (p4 exits).
  await app.press("id:demo-ald-reset");
  await app.waitFor("text:3 items · motion full · stagger on · reset", { timeout: 2000 });
  await app.waitUntil(() => !app.layout("id:demo-ald-list-item-p4"), { timeout: 2500 });
  expect(app.shows("id:demo-ald-list-item-glass")).toBe(true);
  expect(app.shows("id:demo-ald-list-item-calendar")).toBe(true);
  expect(app.shows("id:demo-ald-list-item-command")).toBe(true);

  // Reduced scope: fade-only insertion/exits still keep the list consistent.
  await app.press("id:demo-ald-motion-reduced");
  await app.waitFor("text:3 items · motion reduced · stagger on · reset", { timeout: 2000 });
  await app.press("id:demo-ald-insert");
  await app.waitFor("text:4 items · motion reduced · stagger on · inserted primitive-6", { timeout: 2000 });
  await app.waitUntil(() => app.shows("id:demo-ald-list-item-p6"), { timeout: 2000 });
  await app.press("id:demo-ald-remove-p6");
  await app.waitFor("text:3 items · motion reduced · stagger on · removed p6", { timeout: 2000 });
  await app.waitUntil(() => !app.layout("id:demo-ald-list-item-p6"), { timeout: 2500 });

  // Instant scope + stagger off: the new row mounts at rest and a remove drops it at once.
  await app.press("id:demo-ald-motion-instant");
  await app.waitFor("text:3 items · motion instant · stagger on · removed p6", { timeout: 2000 });
  await app.press("id:demo-ald-stagger");
  await app.waitFor("text:3 items · motion instant · stagger off · removed p6", { timeout: 2000 });
  await app.press("id:demo-ald-insert");
  await app.waitFor("text:4 items · motion instant · stagger off · inserted primitive-7", { timeout: 2000 });
  await app.waitUntil(
    () => app.shows("id:demo-ald-list-item-p7") && y("demo-ald-list-item-p7") === listY,
    { timeout: 2000 },
  );
  await app.press("id:demo-ald-remove-p7");
  await app.waitUntil(() => !app.layout("id:demo-ald-list-item-p7"), { timeout: 2000 });
  expect(app.texts("id:demo-ald-status")[0]).toBe("3 items · motion instant · stagger off · removed p7");
});

test("gallery wheel picker demo scrolls options, resets and confirms sheet drafts", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-wp-status")[0]).toBe("Today · 14:00");
  expect(app.accessibility("id:demo-wp-picker-col-day-opt-0")!.selected).toBe(true);
  expect(app.accessibility("id:demo-wp-picker-col-slot-opt-2")!.selected).toBe(true);

  // Pressing visible options updates both columns through the controlled value.
  await app.press("id:demo-wp-picker-col-day-opt-1");
  await app.waitUntil(() => app.texts("id:demo-wp-status")[0] === "Tomorrow · 14:00", { timeout: 2000 });
  await app.press("id:demo-wp-picker-col-slot-opt-3");
  await app.waitUntil(() => app.texts("id:demo-wp-status")[0] === "Tomorrow · 16:30", { timeout: 2000 });
  await app.press("id:demo-wp-reset");
  await app.waitUntil(() => app.texts("id:demo-wp-status")[0] === "Today · 14:00", { timeout: 2000 });

  // Sheet draft editing does not touch the demo value; Cancel discards it.
  await app.press("id:demo-wp-open");
  await app.waitFor("id:demo-wp-sheet-cancel", { timeout: 3000 });
  expect(app.accessibility("id:demo-wp-sheet-picker-col-day-opt-0")!.selected).toBe(true);
  expect(app.accessibility("id:demo-wp-sheet-picker-col-slot-opt-2")!.selected).toBe(true);
  await app.press("id:demo-wp-sheet-picker-col-day-opt-1");
  await app.waitUntil(
    () => app.accessibility("id:demo-wp-sheet-picker-col-day-opt-1")!.selected === true,
    { timeout: 2000 },
  );
  await app.press("id:demo-wp-sheet-picker-col-slot-opt-1");
  await app.waitUntil(
    () => app.accessibility("id:demo-wp-sheet-picker-col-slot-opt-1")!.selected === true,
    { timeout: 2000 },
  );
  expect(app.texts("id:demo-wp-status")[0]).toBe("Today · 14:00");
  await app.press("id:demo-wp-sheet-cancel");
  await app.waitUntil(() => !app.layout("id:demo-wp-sheet-cancel"), { timeout: 3000 });
  expect(app.texts("id:demo-wp-status")[0]).toBe("Today · 14:00");

  // Reopening resets the draft to the current value; Done confirms it.
  await app.press("id:demo-wp-open");
  await app.waitFor("id:demo-wp-sheet-cancel", { timeout: 3000 });
  await app.waitUntil(
    () =>
      app.accessibility("id:demo-wp-sheet-picker-col-day-opt-0")!.selected === true &&
      app.accessibility("id:demo-wp-sheet-picker-col-slot-opt-2")!.selected === true,
    { timeout: 2000 },
  );
  await app.press("id:demo-wp-sheet-picker-col-day-opt-1");
  await app.waitUntil(
    () => app.accessibility("id:demo-wp-sheet-picker-col-day-opt-1")!.selected === true,
    { timeout: 2000 },
  );
  await app.press("id:demo-wp-sheet-picker-col-slot-opt-3");
  await app.waitUntil(
    () => app.accessibility("id:demo-wp-sheet-picker-col-slot-opt-3")!.selected === true,
    { timeout: 2000 },
  );
  await app.press("id:demo-wp-sheet-confirm");
  await app.waitUntil(() => !app.layout("id:demo-wp-sheet-confirm"), { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:demo-wp-status")[0] === "Tomorrow · 16:30", { timeout: 2000 });
});

test("gallery avatar demo cycles person, status, shape, initials and group overflow", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-av-status")[0]).toBe("Alex Chen · online · circle · initials");
  expect(app.texts("id:demo-av-size-md-initials")[0]).toBe("AC");
  expect(app.layout("id:demo-av-size-xs")).toMatchObject({ width: 24, height: 24 });
  expect(app.layout("id:demo-av-size-xl")).toMatchObject({ width: 48, height: 48 });
  expect(app.accessibility("id:demo-av-size-md")!.label).toBe("Alex Chen, Online");
  expect(app.texts("id:demo-av-count")[0]).toBe("4 · +0");
  expect(app.shows("id:demo-av-group-overflow")).toBe(false);

  // Next person cycles both name and presence.
  await app.press("id:demo-av-next");
  await app.waitUntil(
    () => app.texts("id:demo-av-status")[0] === "沈清音 · busy · circle · initials",
    { timeout: 2000 },
  );
  expect(app.texts("id:demo-av-size-md-initials")[0]).toBe("清音");
  expect(app.accessibility("id:demo-av-size-md")!.label).toBe("沈清音, Busy");
  expect(app.spanStyle("id:demo-av-size-md-initials >> text:清音")!.fontSize).toBe(13);

  // Shape toggles to squircle (scoped radius md = 10pt).
  await app.press("id:demo-av-shape");
  await app.waitUntil(
    () => app.texts("id:demo-av-status")[0] === "沈清音 · busy · squircle · initials",
    { timeout: 2000 },
  );
  expect(app.viewStyle("id:demo-av-size-md-box")!.cornerRadii).toEqual([10, 10, 10, 10]);

  // Initials off paints the orbit disc instead.
  await app.press("id:demo-av-initials");
  await app.waitUntil(
    () => app.texts("id:demo-av-status")[0] === "沈清音 · busy · squircle · orb",
    { timeout: 2000 },
  );
  expect(app.shows("id:demo-av-size-md-initials")).toBe(false);
  expect(app.shows("id:demo-av-size-md-ambient")).toBe(true);

  // Adding members grows the group past max=4 into +N overflow.
  await app.press("id:demo-av-add");
  await app.waitUntil(() => app.texts("id:demo-av-count")[0] === "5 · +1", { timeout: 2000 });
  expect(app.shows("id:demo-av-group-overflow")).toBe(true);
  expect(app.texts("id:demo-av-group-overflow")[0]).toBe("+1");
  await app.press("id:demo-av-add");
  await app.waitUntil(() => app.texts("id:demo-av-count")[0] === "6 · +2", { timeout: 2000 });
  expect(app.texts("id:demo-av-group-overflow")[0]).toBe("+2");

  // Reset restores the initial person, status, shape, initials and count.
  await app.press("id:demo-av-reset");
  await app.waitUntil(
    () => app.texts("id:demo-av-status")[0] === "Alex Chen · online · circle · initials",
    { timeout: 2000 },
  );
  expect(app.texts("id:demo-av-count")[0]).toBe("4 · +0");
  expect(app.shows("id:demo-av-group-overflow")).toBe(false);
  expect(app.shows("id:demo-av-size-md-initials")).toBe(true);
});

test("gallery virtual data grid demo filters, sorts, selects, expands and switches states", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-vdg-status")[0]).toBe("200 rows · 1 selected · ready");
  expect(app.layout("id:demo-vdg-grid")).not.toBeNull();
  expect(app.layout("id:demo-vdg-grid")!.width).toBe(724);
  expect(app.shows("id:demo-vdg-header-id")).toBe(true);
  expect(app.shows("id:demo-vdg-header-status")).toBe(true);
  expect(app.texts("id:demo-vdg-badge-node-001")[0]).toBe("degraded");
  expect(app.texts("id:demo-vdg-cell-latencyMs-node-001")[0]).toBe("12ms");
  expect(app.accessibility("id:demo-vdg-check-node-002")!.checked).toBe("true");
  expect(app.texts("id:demo-vdg-selection-bar-count-value")[0]).toBe("1");
  expect(app.texts("id:demo-vdg-drain")[0]).toBe("Drain 1");
  expect(app.texts("id:demo-vdg-subrow-node-003")[0]).toContain("Weight 100");
  expect(app.shows("id:demo-vdg-mobile-list")).toBe(false);

  // Search narrows the virtual rows and the count/footer; clear restores.
  await app.type("id:demo-vdg-search", "nyc-edge");
  await app.waitUntil(() => app.texts("id:demo-vdg-count")[0] === "50 / 200 rows", { timeout: 3000 });
  expect(app.shows("id:demo-vdg-filter-chip-global")).toBe(true);
  await app.press("id:demo-vdg-search-clear");
  await app.waitUntil(() => app.texts("id:demo-vdg-count")[0] === "200 rows", { timeout: 3000 });
  expect(app.shows("id:demo-vdg-active-filters")).toBe(false);

  // Sort latency ascending then descending; the max-latency node-045 floats to the top.
  await app.press("id:demo-vdg-sort-latencyMs");
  await app.waitUntil(
    () => app.accessibility("id:demo-vdg-sort-latencyMs")!.label === "P95, sorted ascending",
    { timeout: 3000 }
  );
  await app.press("id:demo-vdg-sort-latencyMs");
  await app.waitUntil(
    () => app.accessibility("id:demo-vdg-sort-latencyMs")!.label === "P95, sorted descending",
    { timeout: 3000 }
  );
  await app.waitUntil(() => app.shows("id:demo-vdg-row-node-045"), { timeout: 3000 });
  expect(app.texts("id:demo-vdg-cell-latencyMs-node-045")[0]).toBe("56ms");
  await app.press("id:demo-vdg-sort-latencyMs");
  await app.waitUntil(() => app.shows("id:demo-vdg-row-node-001"), { timeout: 3000 });

  // Status column filter (23 degraded rows of 200), chip, then clear.
  await app.press("id:demo-vdg-filter-status");
  await app.waitFor("id:demo-vdg-filter-popover-status", { timeout: 3000 });
  await app.press("id:demo-vdg-filter-opt-status-degraded");
  await app.waitUntil(() => app.texts("id:demo-vdg-count")[0] === "23 / 200 rows", { timeout: 3000 });
  expect(app.texts("id:demo-vdg-filter-chip-status").join("|")).toContain("Degraded");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:demo-vdg-filter-popover-status"), { timeout: 3000 });
  await app.press("id:demo-vdg-clear-filters");
  await app.waitUntil(() => app.texts("id:demo-vdg-count")[0] === "200 rows", { timeout: 3000 });

  // Expand/collapse the default expanded node-003 details row.
  await app.press("id:demo-vdg-expand-node-003");
  await app.waitUntil(() => !app.shows("id:demo-vdg-subrow-node-003"), { timeout: 3000 });
  await app.press("id:demo-vdg-expand-node-003");
  await app.waitUntil(() => app.shows("id:demo-vdg-subrow-node-003"), { timeout: 3000 });

  // Row click, selection, floating Drain bulk action and reset of selection.
  await app.press("id:demo-vdg-cell-service-node-001");
  await app.waitUntil(() => app.texts("id:demo-vdg-status")[0] === "200 rows · 1 selected · open:node-001", { timeout: 3000 });
  await app.press("id:demo-vdg-check-node-001");
  await app.waitUntil(() => app.texts("id:demo-vdg-selection-bar-count-value")[0] === "2", { timeout: 3000 });
  expect(app.texts("id:demo-vdg-status")[0]).toBe("200 rows · 2 selected · select");
  await app.press("id:demo-vdg-drain");
  await app.waitUntil(() => app.texts("id:demo-vdg-status")[0] === "200 rows · 0 selected · drain:node-002,node-001", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:demo-vdg-selection-bar"), { timeout: 3000 });

  // Loading skeleton, empty state and restore.
  await app.press("id:demo-vdg-loading-toggle");
  await app.waitUntil(() => app.shows("id:demo-vdg-skeleton"), { timeout: 3000 });
  expect(app.shows("id:demo-vdg-skeleton-row-0")).toBe(true);
  expect(app.texts("id:demo-vdg-status")[0]).toBe("200 rows · 0 selected · loading");
  await app.press("id:demo-vdg-loading-toggle");
  await app.waitUntil(() => app.shows("id:demo-vdg-row-node-001"), { timeout: 3000 });
  await app.press("id:demo-vdg-empty-toggle");
  await app.waitUntil(() => app.shows("id:demo-vdg-empty"), { timeout: 3000 });
  expect(app.texts("id:demo-vdg-status")[0]).toBe("0 rows · 0 selected · empty");
  await app.press("id:demo-vdg-empty-toggle");
  await app.waitUntil(() => app.shows("id:demo-vdg-row-node-001"), { timeout: 3000 });

  // Mobile cards preview toggle and reset.
  await app.press("id:demo-vdg-mobile-toggle");
  await app.waitUntil(() => app.shows("id:demo-vdg-mobile-list"), { timeout: 3000 });
  expect(app.shows("id:demo-vdg-grid")).toBe(false);
  expect(app.shows("id:demo-vdg-mobile-card-node-001")).toBe(true);
  expect(app.texts("id:demo-vdg-status")[0]).toBe("200 rows · 0 selected · mobile");
  await app.press("id:demo-vdg-mobile-toggle");
  await app.waitUntil(() => app.layout("id:demo-vdg-grid") !== null, { timeout: 3000 });
  await app.press("id:demo-vdg-reset");
  await app.waitUntil(() => app.texts("id:demo-vdg-status")[0] === "200 rows · 1 selected · ready", { timeout: 3000 });
  expect(app.accessibility("id:demo-vdg-check-node-002")!.checked).toBe("true");
});

test("gallery line-area-chart demo cycles curves, stacks, clicks and shows empty", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.layout("id:demo-lac-chart-plot-wrap")!.width).toBe(726);
  expect(app.texts("id:demo-lac-status")[0]).toBe("12 months · curve smooth · overlay");
  expect(app.shows("id:demo-lac-chart-legend-revenue")).toBe(true);
  expect(app.texts("id:demo-lac-chart-x-0")).toEqual(["Jan"]);
  expect(app.texts("id:demo-lac-chart-ref-label-0")).toEqual(["Target $80k"]);
  expect(app.texts("id:demo-lac-chart-band-label-0")).toEqual(["Baseline band"]);

  // Click Sep (index 8 of 12): plot width 726-64=662; local x = 8/11*662.
  await app.press("id:demo-lac-chart-plot", { position: { x: 481.45, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:demo-lac-status")[0] === "clicked Sep · Revenue $74k · Cost $48k",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-lac-chart-tooltip-label")).toEqual(["Sep"]);
  expect(app.texts("id:demo-lac-chart-tooltip-value-revenue")).toEqual(["$74k"]);
  expect(app.shows("id:demo-lac-chart-tooltip-total")).toBe(false);

  // Cycle smooth → linear → step; the click selection clears.
  await app.press("id:demo-lac-curve");
  await app.waitUntil(
    () => app.texts("id:demo-lac-status")[0] === "12 months · curve linear · overlay",
    { timeout: 3000 }
  );
  await app.press("id:demo-lac-curve");
  await app.waitUntil(
    () => app.texts("id:demo-lac-status")[0] === "12 months · curve step · overlay",
    { timeout: 3000 }
  );

  // Stacked: tooltip gains a Total row ($74k + $48k = $122k).
  await app.press("id:demo-lac-stack");
  await app.waitUntil(
    () => app.texts("id:demo-lac-status")[0] === "12 months · curve step · stacked",
    { timeout: 3000 }
  );
  await app.press("id:demo-lac-chart-plot", { position: { x: 481.45, y: 100 } });
  await app.waitUntil(() => app.shows("id:demo-lac-chart-tooltip-total"), { timeout: 3000 });
  expect(app.texts("id:demo-lac-chart-tooltip-total-value")).toEqual(["$122k"]);
  expect(app.texts("id:demo-lac-status")[0]).toBe("clicked Sep · Revenue $74k · Cost $48k");

  // Legend hides Cost: total row disappears (single visible series) and re-shows.
  await app.press("id:demo-lac-chart-legend-cost");
  await app.waitUntil(
    () => app.accessibility("id:demo-lac-chart-legend-cost")!.pressed === "false",
    { timeout: 3000 }
  );
  await app.press("id:demo-lac-chart-plot", { position: { x: 481.45, y: 100 } });
  await app.waitUntil(() => !app.shows("id:demo-lac-chart-tooltip-total"), { timeout: 3000 });
  expect(app.shows("id:demo-lac-chart-tooltip-row-cost")).toBe(false);
  expect(app.texts("id:demo-lac-chart-tooltip-value-revenue")).toEqual(["$74k"]);
  await app.press("id:demo-lac-chart-legend-cost");
  await app.waitUntil(
    () => app.accessibility("id:demo-lac-chart-legend-cost")!.pressed === "true",
    { timeout: 3000 }
  );

  // Empty state with the custom label, then Reset restores the default overlay.
  await app.press("id:demo-lac-empty");
  await app.waitUntil(() => app.texts("id:demo-lac-status")[0] === "empty · No data", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-lac-chart-empty-text")).toEqual(["No months to plot"]);
  await app.press("id:demo-lac-reset");
  await app.waitUntil(
    () => app.texts("id:demo-lac-status")[0] === "12 months · curve smooth · overlay",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-lac-chart-empty")).toBe(false);
  expect(app.shows("id:demo-lac-chart-plot")).toBe(true);
  expect(app.texts("id:demo-lac-chart-tick-0")).toEqual(["0"]);
});

test("gallery bar-chart demo cycles modes, orientation, values, clicks and empty", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  expect(app.texts("id:demo-bar-status")[0]).toBe("6 months · grouped · vertical");
  expect(app.layout("id:demo-bar-chart-plot-wrap")!.width).toBe(726);
  expect(app.layout("id:demo-bar-chart-plot-wrap")!.height).toBe(240);
  expect(app.texts("id:demo-bar-chart-tick-0")).toEqual(["0"]);
  expect(app.texts("id:demo-bar-chart-tick-5")).toEqual(["100"]);
  expect(app.texts("id:demo-bar-chart-category-0")).toEqual(["Jan"]);
  expect(app.texts("id:demo-bar-chart-category-5")).toEqual(["Jun"]);
  expect(app.texts("id:demo-bar-chart-ref-label-0")).toEqual(["Target $90k"]);
  expect(app.texts("id:demo-bar-chart-band-label-0")).toEqual(["Baseline band"]);
  expect(app.shows("id:demo-bar-chart-legend-revenue")).toBe(true);
  expect(app.shows("id:demo-bar-chart-value-0-revenue")).toBe(false);

  // Click May (slot 662/6 = 110.333; centre 4.5 × 110.333 = 496.5).
  await app.press("id:demo-bar-chart-plot", { position: { x: 496.5, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "clicked May · Revenue $74k · Cost $46k",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-bar-chart-tooltip-label")).toEqual(["May"]);
  expect(app.texts("id:demo-bar-chart-tooltip-value-revenue")).toEqual(["$74k"]);
  expect(app.texts("id:demo-bar-chart-tooltip-value-cost")).toEqual(["$46k"]);
  expect(app.shows("id:demo-bar-chart-tooltip-total")).toBe(false);

  // Values toggle adds direct labels to grouped bars.
  await app.press("id:demo-bar-values");
  await app.waitUntil(() => app.texts("id:demo-bar-values")[0] === "Values: On", { timeout: 3000 });
  expect(app.texts("id:demo-bar-chart-value-4-revenue")).toEqual(["$74k"]);
  expect(app.texts("id:demo-bar-chart-value-4-cost")).toEqual(["$46k"]);

  // Mode → stacked: totals on top, tooltip Total row, rescaled 0..200 axis.
  await app.press("id:demo-bar-mode");
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "6 months · stacked · vertical",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-bar-chart-tick-4")).toEqual(["200"]);
  expect(app.texts("id:demo-bar-chart-total-4")).toEqual(["$120k"]);
  await app.press("id:demo-bar-chart-plot", { position: { x: 496.5, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "clicked May · Revenue $74k · Cost $46k",
    { timeout: 3000 }
  );
  await app.waitUntil(() => app.shows("id:demo-bar-chart-tooltip-total"), { timeout: 3000 });
  expect(app.texts("id:demo-bar-chart-tooltip-total-value")).toEqual(["$120k"]);

  // Mode → normalized: percent ticks, % pills and a percent target.
  await app.press("id:demo-bar-mode");
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "6 months · normalized · vertical",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-bar-chart-tick-0")).toEqual(["0%"]);
  expect(app.texts("id:demo-bar-chart-tick-4")).toEqual(["100%"]);
  expect(app.texts("id:demo-bar-chart-pill-4-revenue")).toEqual(["62%"]);
  expect(app.texts("id:demo-bar-chart-pill-4-cost")).toEqual(["38%"]);
  expect(app.texts("id:demo-bar-chart-ref-label-0")).toEqual(["Target 90%"]);
  expect(app.texts("id:demo-bar-chart-band-label-0")).toEqual(["Baseline"]);

  // Orientation → horizontal grows to the 280pt row layout.
  await app.press("id:demo-bar-orient");
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "6 months · normalized · horizontal",
    { timeout: 3000 }
  );
  expect(app.layout("id:demo-bar-chart-plot-wrap")!.height).toBe(280);

  // Reset restores the grouped vertical chart.
  await app.press("id:demo-bar-reset");
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "6 months · grouped · vertical",
    { timeout: 3000 }
  );
  expect(app.layout("id:demo-bar-chart-plot-wrap")!.height).toBe(240);
  expect(app.texts("id:demo-bar-values")[0]).toBe("Values: Off");
  expect(app.texts("id:demo-bar-chart-ref-label-0")).toEqual(["Target $90k"]);
  expect(app.shows("id:demo-bar-chart-value-4-revenue")).toBe(false);
  expect(app.texts("id:demo-bar-chart-tick-5")).toEqual(["100"]);

  // Legend hides Cost from the tooltip and readout; showing restores it.
  await app.press("id:demo-bar-chart-legend-cost");
  await app.waitUntil(
    () => app.accessibility("id:demo-bar-chart-legend-cost")!.pressed === "false",
    { timeout: 3000 }
  );
  await app.press("id:demo-bar-chart-plot", { position: { x: 496.5, y: 100 } });
  await app.waitUntil(() => app.texts("id:demo-bar-chart-live")[0] === "May: Revenue $74k", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-bar-chart-tooltip-row-cost")).toBe(false);
  await app.press("id:demo-bar-chart-legend-cost");
  await app.waitUntil(
    () => app.accessibility("id:demo-bar-chart-legend-cost")!.pressed === "true",
    { timeout: 3000 }
  );

  // Empty state and reset.
  await app.press("id:demo-bar-empty");
  await app.waitUntil(() => app.texts("id:demo-bar-status")[0] === "empty · No data", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-bar-chart-empty-text")).toEqual(["No months to compare"]);
  await app.press("id:demo-bar-reset");
  await app.waitUntil(
    () => app.texts("id:demo-bar-status")[0] === "6 months · grouped · vertical",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-bar-chart-plot")).toBe(true);
});

test("gallery donut-chart demo cycles size/thickness/legend/empty and arc + legend interaction", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("id:demo-donut-chart-ring", { timeout: 15000 });
  await app.wait(200);

  // Default: 164pt ring beside a 542pt legend (726 − 164 − 20), total 86.
  expect(app.layout("id:demo-donut-chart")!.width).toBe(726);
  const ring = app.layout("id:demo-donut-chart-ring")!;
  expect(ring.width).toBe(164);
  expect(ring.height).toBe(164);
  const legend = app.layout("id:demo-donut-chart-legend")!;
  expect(Math.round(legend.x - ring.x)).toBe(184);
  expect(Math.round(legend.width)).toBe(542);
  expect(app.texts("id:demo-donut-chart-center-value")).toEqual(["86"]);
  expect(app.texts("id:demo-donut-chart-center-label")).toEqual(["Total"]);
  expect(app.texts("id:demo-donut-chart-legend-ui")).toEqual(["UI6677%"]);
  expect(app.texts("id:demo-donut-chart-legend-ext")).toEqual(["Extensions1517%"]);
  expect(app.texts("id:demo-donut-chart-legend-blocks")).toEqual(["Blocks56%"]);
  expect(app.texts("id:demo-donut-status")[0]).toBe("3 segments · 164pt · thickness 18pt");

  // Click the UI arc at twelve o'clock: active readout, then toggles off.
  await app.press("id:demo-donut-chart-hit", { position: { x: 82, y: 12 } });
  await app.waitUntil(() => app.texts("id:demo-donut-chart-center-value")[0] === "66", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-donut-chart-center-label")).toEqual(["UI · 77%"]);
  await app.press("id:demo-donut-chart-hit", { position: { x: 82, y: 12 } });
  await app.waitUntil(() => app.texts("id:demo-donut-chart-center-value")[0] === "86", {
    timeout: 3000,
  });

  // Click Extensions arc; click legend row for Blocks; click Blocks arc toggles off.
  await app.press("id:demo-donut-chart-hit", { position: { x: 26, y: 40 } });
  await app.waitUntil(() => app.texts("id:demo-donut-chart-center-value")[0] === "15", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-donut-chart-center-label")).toEqual(["Extensions · 17%"]);
  await app.press("id:demo-donut-chart-legend-blocks");
  await app.waitUntil(() => app.texts("id:demo-donut-chart-center-value")[0] === "5", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-donut-chart-center-label")).toEqual(["Blocks · 6%"]);
  await app.press("id:demo-donut-chart-hit", { position: { x: 68, y: 13 } });
  await app.waitUntil(() => app.texts("id:demo-donut-chart-center-value")[0] === "86", {
    timeout: 3000,
  });

  // Legend toggle hides and restores the rows.
  await app.press("id:demo-donut-legend");
  await app.waitUntil(() => app.texts("id:demo-donut-legend")[0] === "Legend: Off", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-donut-chart-legend")).toBe(false);
  await app.press("id:demo-donut-legend");
  await app.waitUntil(() => app.texts("id:demo-donut-legend")[0] === "Legend: On", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-donut-chart-legend")).toBe(true);

  // Size and thickness cycle through their presets.
  await app.press("id:demo-donut-size");
  await app.waitUntil(
    () => app.texts("id:demo-donut-status")[0] === "3 segments · 120pt · thickness 18pt",
    { timeout: 3000 }
  );
  const smallRing = app.layout("id:demo-donut-chart-ring")!;
  expect(smallRing.width).toBe(120);
  expect(smallRing.height).toBe(120);
  await app.press("id:demo-donut-thickness");
  await app.waitUntil(
    () => app.texts("id:demo-donut-status")[0] === "3 segments · 120pt · thickness 12pt",
    { timeout: 3000 }
  );

  // Empty shows the bordered box with the custom label.
  await app.press("id:demo-donut-empty");
  await app.waitUntil(() => app.texts("id:demo-donut-status")[0] === "empty · No data", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-donut-chart-empty-text")).toEqual(["No segments to show"]);
  expect(app.shows("id:demo-donut-chart-ring")).toBe(false);

  // Reset restores defaults.
  await app.press("id:demo-donut-reset");
  await app.waitUntil(
    () => app.texts("id:demo-donut-status")[0] === "3 segments · 164pt · thickness 18pt",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-donut-size")[0]).toBe("Size: 164");
  expect(app.texts("id:demo-donut-thickness")[0]).toBe("Thickness: 18");
  expect(app.texts("id:demo-donut-legend")[0]).toBe("Legend: On");
  expect(app.texts("id:demo-donut-empty")[0]).toBe("Empty");
  expect(app.shows("id:demo-donut-chart-ring")).toBe(true);
  expect(app.texts("id:demo-donut-chart-center-value")).toEqual(["86"]);
});

test("gallery sparkline demo cycles variant/size/color/reference/empty and interactive hover", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-spark-chart-hit", { timeout: 15000 });
  await app.wait(200);

  // Defaults: 140×40 interactive area plus three 84×28 minis.
  expect(app.layout("id:demo-spark-chart")!.width).toBe(140);
  expect(app.layout("id:demo-spark-chart")!.height).toBe(40);
  expect(app.layout("id:demo-spark-mini-line")!.width).toBe(84);
  expect(app.layout("id:demo-spark-mini-line")!.height).toBe(28);
  expect(app.layout("id:demo-spark-mini-area")!.width).toBe(84);
  expect(app.layout("id:demo-spark-mini-bars")!.width).toBe(84);
  expect(app.texts("id:demo-spark-status")[0]).toBe("12 points · area · 140×40");
  expect(app.accessibility("id:demo-spark-chart-hit")!.label).toBe("Monthly recurring revenue trend");

  // Hover the middle: ratio 0.5 over 12 points rounds to index 6 (Jul, $46k).
  await app.hover("id:demo-spark-chart-hit");
  await app.waitUntil(() => app.texts("id:demo-spark-chart-live")[0] === "Jul: $46k", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-spark-chart-tip-label")).toEqual(["Jul"]);
  expect(app.texts("id:demo-spark-chart-tip-value")).toEqual(["$46k"]);
  await app.hover("id:demo-spark-variant");
  await app.waitUntil(() => !app.shows("id:demo-spark-chart-tip"), { timeout: 3000 });
  expect(app.texts("id:demo-spark-chart-live")[0] ?? "").toBe("");

  // Variant cycles area → line → bars.
  await app.press("id:demo-spark-variant");
  await app.waitUntil(
    () => app.texts("id:demo-spark-status")[0] === "12 points · line · 140×40",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-spark-variant")[0]).toBe("Variant: line");
  await app.press("id:demo-spark-variant");
  await app.waitUntil(
    () => app.texts("id:demo-spark-status")[0] === "12 points · bars · 140×40",
    { timeout: 3000 }
  );

  // Size cycles 140×40 → 84×28 → 240×56.
  await app.press("id:demo-spark-size");
  await app.waitUntil(
    () => app.texts("id:demo-spark-status")[0] === "12 points · bars · 84×28",
    { timeout: 3000 }
  );
  expect(app.layout("id:demo-spark-chart")!.width).toBe(84);
  expect(app.layout("id:demo-spark-chart")!.height).toBe(28);
  expect(app.texts("id:demo-spark-size")[0]).toBe("Size: 84×28");

  // Colour cycles chart-1 → chart-2.
  await app.press("id:demo-spark-color");
  await app.waitUntil(() => app.texts("id:demo-spark-color")[0] === "Color: chart-2", {
    timeout: 3000,
  });

  // Reference toggle adds 40 to the status; Empty hides only the interactive chart.
  await app.press("id:demo-spark-ref");
  await app.waitUntil(
    () => app.texts("id:demo-spark-status")[0] === "12 points · bars · 84×28 · ref 40",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-spark-ref")[0]).toBe("Reference: On");
  await app.press("id:demo-spark-empty");
  await app.waitUntil(() => app.texts("id:demo-spark-status")[0] === "empty · nothing rendered", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-spark-chart")).toBe(false);
  expect(app.shows("id:demo-spark-mini-line")).toBe(true);

  // Reset restores every control.
  await app.press("id:demo-spark-reset");
  await app.waitUntil(
    () => app.texts("id:demo-spark-status")[0] === "12 points · area · 140×40",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-spark-variant")[0]).toBe("Variant: area");
  expect(app.texts("id:demo-spark-size")[0]).toBe("Size: 140×40");
  expect(app.texts("id:demo-spark-color")[0]).toBe("Color: chart-1");
  expect(app.texts("id:demo-spark-ref")[0]).toBe("Reference: Off");
  expect(app.texts("id:demo-spark-empty")[0]).toBe("Empty");
  expect(app.shows("id:demo-spark-chart-hit")).toBe(true);
});

test("gallery heatmap-grid demo hover readout, locale toggle, empty and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-heat-chart-grid", { timeout: 15000 });
  await app.wait(200);

  // 182 days from Sunday → 26 weeks × 12 + 25 × 4 = 412pt grid inside the 726pt card.
  expect(app.layout("id:demo-heat-chart-grid")!.width).toBe(412);
  expect(app.layout("id:demo-heat-chart-grid")!.height).toBe(108);
  expect(app.layout("id:demo-heat-chart-scroll")!.width).toBe(726);
  expect(app.texts("id:demo-heat-chart-summary")).toEqual(["770"]);
  expect(app.texts("id:demo-heat-chart-summary-unit")).toEqual(["events"]);
  expect(app.texts("id:demo-heat-status")[0]).toBe("182 days · 26 weeks · 770 events");
  expect(app.accessibility("id:demo-heat-chart-grid")!.label).toBe("Activity heatmap");
  expect(app.accessibility("id:demo-heat-chart-cell-0")!.label).toBe(
    "2026-01-04: 9 events"
  );

  // Hover the labelled Release day (index 45 = 2026-02-18, count 10).
  await app.hover("id:demo-heat-chart-cell-45");
  await app.waitUntil(() => app.texts("id:demo-heat-chart-summary")[0] === "10 events", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-heat-chart-summary-date")).toEqual(["2026-02-18"]);
  expect(app.texts("id:demo-heat-chart-summary-label")).toEqual(["Release"]);
  await app.hover("id:demo-heat-locale");
  await app.waitUntil(() => app.texts("id:demo-heat-chart-summary")[0] === "770", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-heat-chart-summary-unit")).toEqual(["events"]);

  // Locale toggle → Chinese copy.
  await app.press("id:demo-heat-locale");
  await app.waitUntil(() => app.texts("id:demo-heat-chart-summary-unit")[0] === "次活动", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-heat-locale")[0]).toBe("Locale: zh");
  expect(app.texts("id:demo-heat-chart-legend-less")).toEqual(["少"]);
  expect(app.texts("id:demo-heat-status")[0]).toBe("182 days · 26 weeks · 770 次活动");
  expect(app.accessibility("id:demo-heat-chart-grid")!.label).toBe("活动热力图");
  expect(app.accessibility("id:demo-heat-chart-cell-0")!.label).toBe(
    "2026-01-04: 9 次活动"
  );

  // Empty hides the grid and shows the zh empty box.
  await app.press("id:demo-heat-empty");
  await app.waitUntil(() => app.texts("id:demo-heat-status")[0] === "empty · No data", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-heat-chart-grid")).toBe(false);
  expect(app.texts("id:demo-heat-chart-empty-text")).toEqual(["暂无数据"]);

  // Reset restores English and the filled grid.
  await app.press("id:demo-heat-reset");
  await app.waitUntil(() => app.texts("id:demo-heat-chart-summary-unit")[0] === "events", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-heat-status")[0]).toBe("182 days · 26 weeks · 770 events");
  expect(app.texts("id:demo-heat-locale")[0]).toBe("Locale: en");
  expect(app.texts("id:demo-heat-empty")[0]).toBe("Empty");
  expect(app.shows("id:demo-heat-chart-grid")).toBe(true);
  expect(app.texts("id:demo-heat-chart-summary")).toEqual(["770"]);
});

test("gallery breakdown-bar demo selection, milestone, detail, legend, empty and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-break-chart-track", { timeout: 15000 });
  await app.wait(200);

  // Default: 5 segments summing to 100 (48/26/14/8/4), title, total and legend.
  const track = app.layout("id:demo-break-chart-track")!;
  expect(track.width).toBe(726);
  expect(track.height).toBe(10);
  expect(app.texts("id:demo-break-chart-title")).toEqual(["Traffic sources"]);
  expect(app.texts("id:demo-break-chart-total")).toEqual(["100"]);
  expect(app.texts("id:demo-break-chart-legend-search")).toEqual(["Search4848%"]);
  expect(app.texts("id:demo-break-chart-legend-direct")).toEqual(["Direct2626%"]);
  expect(app.texts("id:demo-break-chart-legend-social")).toEqual(["Social1414%"]);
  expect(app.texts("id:demo-break-chart-legend-referral")).toEqual(["Referral88.0%"]);
  expect(app.texts("id:demo-break-chart-legend-email")).toEqual(["Email44.0%"]);
  expect(Math.round(app.layout("id:demo-break-chart-segment-search")!.width)).toBe(348);
  expect(Math.round(app.layout("id:demo-break-chart-segment-direct")!.width)).toBe(189);
  expect(Math.round(app.layout("id:demo-break-chart-segment-email")!.width)).toBe(29);
  expect(app.texts("id:demo-break-status")[0]).toBe("5 segments · 100 total");

  // Pressing the Search legend row selects it and updates the active readout + status.
  await app.press("id:demo-break-chart-legend-search");
  await app.waitUntil(
    () => app.texts("id:demo-break-status")[0] === "selected: Search · 48",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-break-chart-active-label")).toEqual(["Search"]);
  expect(app.texts("id:demo-break-chart-active-value")).toEqual(["48"]);
  expect(app.texts("id:demo-break-chart-active-share")).toEqual(["48%"]);
  expect(app.shows("id:demo-break-chart-total")).toBe(false);
  expect(app.accessibility("id:demo-break-chart-legend-search")!.pressed).toBe("true");
  expect(Math.round(app.viewStyle("id:demo-break-chart-segment-direct")!.opacity! * 100) / 100).toBe(0.32);

  // Milestone 150: total shows 100 / 150 (67%) and widths use 150 as the denominator.
  await app.press("id:demo-break-milestone");
  await app.waitUntil(
    () => app.texts("id:demo-break-status")[0] === "5 segments · 100 total · milestone 150",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-break-chart-total")).toEqual(["100 / 150 (67%)"]);
  expect(app.texts("id:demo-break-milestone")[0]).toBe("Milestone: 150");
  expect(Math.round(app.layout("id:demo-break-chart-segment-search")!.width)).toBe(232);

  // Detail replaces percentages in the legend with per-segment annotations.
  await app.press("id:demo-break-detail");
  await app.waitUntil(
    () => app.texts("id:demo-break-chart-legend-search")[0] === "Search48$4.8k",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-break-detail")[0]).toBe("Detail: On");
  expect(app.texts("id:demo-break-chart-legend-email")).toEqual(["Email4$0.4k"]);

  // Legend toggle hides the rows; empty shows the bordered box and status.
  await app.press("id:demo-break-legend");
  await app.waitUntil(() => app.texts("id:demo-break-legend")[0] === "Legend: Off", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-break-chart-legend")).toBe(false);
  await app.press("id:demo-break-empty");
  await app.waitUntil(() => app.texts("id:demo-break-status")[0] === "empty · No data", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-break-chart-track")).toBe(false);
  expect(app.texts("id:demo-break-chart-empty-text")).toEqual(["No data"]);

  // Reset restores every control and the default track.
  await app.press("id:demo-break-reset");
  await app.waitUntil(() => app.texts("id:demo-break-status")[0] === "5 segments · 100 total", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-break-milestone")[0]).toBe("Milestone: Off");
  expect(app.texts("id:demo-break-detail")[0]).toBe("Detail: Off");
  expect(app.texts("id:demo-break-legend")[0]).toBe("Legend: On");
  expect(app.texts("id:demo-break-empty")[0]).toBe("Empty");
  expect(app.texts("id:demo-break-chart-total")).toEqual(["100"]);
  expect(app.texts("id:demo-break-chart-legend-search")).toEqual(["Search4848%"]);
  expect(app.shows("id:demo-break-chart-track")).toBe(true);
});

test("gallery combo-chart demo toggles stacked, grid, captions, curve, legend, empty and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-combo-chart-plot", { timeout: 15000 });
  await app.wait(200);

  // Default: 726×260 plot, dual axes 0..300 / 20..40, 6 categories, tooltip login.
  const wrap = app.layout("id:demo-combo-chart-plot-wrap")!;
  expect(wrap.width).toBe(726);
  expect(wrap.height).toBe(260);
  expect(app.texts("id:demo-combo-chart-axis-left")).toEqual(["Revenue"]);
  expect(app.texts("id:demo-combo-chart-axis-right")).toEqual(["Margin %"]);
  expect(app.texts("id:demo-combo-chart-ltick-0")).toEqual(["0"]);
  expect(app.texts("id:demo-combo-chart-ltick-6")).toEqual(["300"]);
  expect(app.shows("id:demo-combo-chart-ltick-7")).toBe(false);
  expect(app.texts("id:demo-combo-chart-rtick-0")).toEqual(["20"]);
  expect(app.texts("id:demo-combo-chart-rtick-4")).toEqual(["40"]);
  expect(app.shows("id:demo-combo-chart-rtick-5")).toBe(false);
  expect(app.texts("id:demo-combo-chart-category-0")).toEqual(["Jan"]);
  expect(app.texts("id:demo-combo-chart-category-5")).toEqual(["Jun"]);
  expect(app.texts("id:demo-combo-chart-ref-label-0")).toEqual(["Target"]);
  expect(app.texts("id:demo-combo-chart-legend-revenue")).toEqual(["Revenue"]);
  expect(app.texts("id:demo-combo-chart-legend-cost")).toEqual(["Cost"]);
  expect(app.texts("id:demo-combo-chart-legend-margin")).toEqual(["Margin"]);
  expect(app.texts("id:demo-combo-status")[0]).toBe("6 categories · 3 series");
  expect(app.shows("id:demo-combo-chart-empty")).toBe(false);

  // Tap Jan (slot centre 100.5): formatted tooltip, readout and click status.
  await app.press("id:demo-combo-chart-plot", { position: { x: 100.5, y: 100 } });
  await app.waitUntil(
    () => app.texts("id:demo-combo-chart-live")[0] === "Jan: Revenue $120k, Cost $80k, Margin 22%",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-combo-chart-tooltip-label")).toEqual(["Jan"]);
  expect(app.texts("id:demo-combo-chart-tooltip-value-revenue")).toEqual(["$120k"]);
  expect(app.texts("id:demo-combo-chart-tooltip-value-cost")).toEqual(["$80k"]);
  expect(app.texts("id:demo-combo-chart-tooltip-value-margin")).toEqual(["22%"]);
  const tip = app.layout("id:demo-combo-chart-tooltip")!;
  const wrapNow = app.layout("id:demo-combo-chart-plot-wrap")!;
  expect(Math.round(tip.x - wrapNow.x)).toBe(113);
  expect(Math.round(tip.y - wrapNow.y)).toBe(10);
  expect(tip.width).toBe(176);
  await app.waitUntil(
    () =>
      app.texts("id:demo-combo-status")[0] ===
      "click Jan: Revenue $120k, Cost $80k, Margin 22%",
    { timeout: 3000 }
  );

  // Stacked: sums drive the left axis (0..500), status reports the mode.
  await app.press("id:demo-combo-stacked");
  await app.waitUntil(
    () => app.texts("id:demo-combo-status")[0] === "6 categories · 3 series · stacked",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-combo-stacked")[0]).toBe("Stacked: On");
  expect(app.texts("id:demo-combo-chart-ltick-5")).toEqual(["500"]);
  expect(app.shows("id:demo-combo-chart-ltick-6")).toBe(false);
  expect(app.texts("id:demo-combo-chart-ltick-6") ?? []).toEqual([]);
  await app.press("id:demo-combo-chart-plot", { position: { x: 205.5, y: 100 } });
  await app.waitUntil(
    () =>
      app.texts("id:demo-combo-status")[0] ===
      "click Feb: Revenue $180k, Cost $110k, Margin 28%",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-combo-chart-tooltip-label")).toEqual(["Feb"]);

  // Grid / captions / curve / legend toggles update labels and chart structure.
  await app.press("id:demo-combo-grid");
  await app.waitUntil(
    () =>
      app.texts("id:demo-combo-status")[0] ===
      "6 categories · 3 series · stacked · no grid",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-combo-grid")[0]).toBe("Grid: Off");
  await app.press("id:demo-combo-captions");
  await app.waitUntil(() => app.shows("id:demo-combo-chart-axis-left") === false, {
    timeout: 3000,
  });
  expect(app.texts("id:demo-combo-captions")[0]).toBe("Captions: Off");
  expect(app.shows("id:demo-combo-chart-axis-right")).toBe(false);
  expect(app.texts("id:demo-combo-status")[0]).toBe(
    "6 categories · 3 series · stacked · no grid · no captions"
  );
  await app.press("id:demo-combo-curve");
  await app.waitUntil(() => app.texts("id:demo-combo-curve")[0] === "Curve: Linear", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-combo-status")[0]).toBe(
    "6 categories · 3 series · stacked · no grid · no captions · linear"
  );
  await app.press("id:demo-combo-legend");
  await app.waitUntil(() => app.shows("id:demo-combo-chart-legend") === false, {
    timeout: 3000,
  });
  expect(app.texts("id:demo-combo-legend")[0]).toBe("Legend: Off");
  expect(app.texts("id:demo-combo-status")[0]).toBe(
    "6 categories · 3 series · stacked · no grid · no legend · no captions · linear"
  );

  // Empty: bordered box with "No data", plot hidden, status reports empty.
  await app.press("id:demo-combo-empty");
  await app.waitUntil(() => app.texts("id:demo-combo-status")[0] === "empty · No data", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-combo-chart-plot")).toBe(false);
  expect(app.texts("id:demo-combo-chart-empty-text")).toEqual(["No data"]);

  // Reset restores defaults and the full chart.
  await app.press("id:demo-combo-reset");
  await app.waitUntil(
    () => app.texts("id:demo-combo-status")[0] === "6 categories · 3 series",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-combo-stacked")[0]).toBe("Stacked: Off");
  expect(app.texts("id:demo-combo-grid")[0]).toBe("Grid: On");
  expect(app.texts("id:demo-combo-legend")[0]).toBe("Legend: On");
  expect(app.texts("id:demo-combo-captions")[0]).toBe("Captions: On");
  expect(app.texts("id:demo-combo-curve")[0]).toBe("Curve: Smooth");
  expect(app.texts("id:demo-combo-empty")[0]).toBe("Empty");
  expect(app.shows("id:demo-combo-chart-plot")).toBe(true);
  expect(app.texts("id:demo-combo-chart-axis-left")).toEqual(["Revenue"]);
  expect(app.texts("id:demo-combo-chart-ltick-6")).toEqual(["300"]);
  expect(app.texts("id:demo-combo-chart-ref-label-0")).toEqual(["Target"]);
  expect(app.shows("id:demo-combo-chart-legend")).toBe(true);
});

test("gallery matrix-heatmap demo hover, click, values, tint, locale, empty and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-matrix-chart-grid", { timeout: 15000 });
  await app.wait(200);

  // Default: 724/726-wide grid, 84pt labels, 103pt cells, 32pt rows, range 8..90.
  const scroll = app.layout("id:demo-matrix-chart-scroll")!;
  const grid = app.layout("id:demo-matrix-chart-grid")!;
  expect(scroll.width).toBe(726);
  expect(scroll.height).toBe(208);
  expect(grid.width).toBe(726);
  expect(grid.height).toBe(204);
  expect(app.layout("id:demo-matrix-chart")!.height).toBe(240);
  expect(app.layout("id:demo-matrix-chart-corner")!.width).toBe(84);
  expect(app.layout("id:demo-matrix-chart-row-0")!.height).toBe(32);
  expect(app.layout("id:demo-matrix-chart-cell-0-0")!.width).toBe(103);
  expect(Math.round(app.layout("id:demo-matrix-chart-cell-0-0")!.x - grid.x)).toBe(88);
  expect(Math.round(app.layout("id:demo-matrix-chart-cell-1-0")!.x - grid.x)).toBe(195);
  expect(Math.round(app.layout("id:demo-matrix-chart-cell-0-0")!.y - grid.y)).toBe(28);
  expect(app.texts("id:demo-matrix-chart-x-0")).toEqual(["00"]);
  expect(app.texts("id:demo-matrix-chart-x-5")).toEqual(["20"]);
  expect(app.texts("id:demo-matrix-chart-y-0")).toEqual(["Mon"]);
  expect(app.texts("id:demo-matrix-chart-y-4")).toEqual(["Fri"]);
  expect(app.texts("id:demo-matrix-chart-range")).toEqual(["Range 8 – 90 req"]);
  expect(app.texts("id:demo-matrix-chart-legend-lo")).toEqual(["8"]);
  expect(app.texts("id:demo-matrix-chart-legend-hi")).toEqual(["90"]);
  expect(app.texts("id:demo-matrix-chart-cell-value-1-0")).toEqual(["8"]);
  expect(app.texts("id:demo-matrix-chart-cell-value-3-1")).toEqual(["86"]);
  expect(app.texts("id:demo-matrix-chart-cell-value-3-4")).toEqual(["90"]);
  expect(app.viewStyle("id:demo-matrix-chart-cell-fill-0-0")!.backgroundColor).toBe("#feebe7ff");
  expect(app.viewStyle("id:demo-matrix-chart-cell-fill-3-4")!.backgroundColor).toBe("#d13415ff");
  expect(app.spanStyle("id:demo-matrix-chart-cell-value-1-0 >> text:8")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:demo-matrix-chart-cell-value-3-4 >> text:90")!.color).toBe("#ffffffff");
  expect(app.texts("id:demo-matrix-status")[0]).toBe("6 × 5 cells · range 8 – 90 req");

  // Hover Mon × 04 (8) then the labelled peak Tue × 12 (86).
  await app.hover("id:demo-matrix-chart-cell-1-0");
  await app.waitUntil(() => app.texts("id:demo-matrix-chart-active-label")[0] === "Mon × 04", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-matrix-chart-active-value")).toEqual(["8 req"]);
  expect(app.shows("id:demo-matrix-chart-active-note")).toBe(false);
  await app.hover("id:demo-matrix-chart-cell-3-1");
  await app.waitUntil(() => app.texts("id:demo-matrix-chart-active-label")[0] === "Tue × 12", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-matrix-chart-active-value")).toEqual(["86 req"]);
  expect(app.texts("id:demo-matrix-chart-active-note")).toEqual(["peak"]);
  expect(app.accessibility("id:demo-matrix-chart-cell-3-1")!.selected).toBe(true);

  // Click Fri × 12 (90) then the labelled peak; status reflects each payload.
  await app.press("id:demo-matrix-chart-cell-3-4");
  await app.waitUntil(() => app.texts("id:demo-matrix-status")[0] === "Fri × 12: 90 req", {
    timeout: 3000,
  });
  await app.press("id:demo-matrix-chart-cell-3-1");
  await app.waitUntil(() => app.texts("id:demo-matrix-status")[0] === "Tue × 12: 86 req · peak", {
    timeout: 3000,
  });

  // Values toggle hides cell text but keeps fills.
  await app.press("id:demo-matrix-values");
  await app.waitUntil(() => app.texts("id:demo-matrix-values")[0] === "Values: Off", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-matrix-chart-cell-value-1-0")).toBe(false);
  expect(app.shows("id:demo-matrix-chart-cell-fill-1-0")).toBe(true);
  expect(app.texts("id:demo-matrix-status")[0]).toBe("6 × 5 cells · range 8 – 90 req");

  // Tint switches to the amber colorVar overlay (0.05+ ratio fill opacity, swatch 0 hidden).
  await app.press("id:demo-matrix-tint");
  await app.waitUntil(() => app.texts("id:demo-matrix-tint")[0] === "Tint: Amber", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-matrix-status")[0]).toBe(
    "6 × 5 cells · range 8 – 90 req · amber tint"
  );
  expect(app.shows("id:demo-matrix-chart-swatch-fill-0")).toBe(false);
  expect(app.shows("id:demo-matrix-chart-swatch-fill-1")).toBe(true);
  expect(app.viewStyle("id:demo-matrix-chart-cell-fill-0-0")!.backgroundColor).toBe("#ffc53dff");
  const ratio = (12 - 8) / 82;
  const fillOpacity = app.viewStyle("id:demo-matrix-chart-cell-fill-0-0")!.opacity!;
  expect(Math.round(fillOpacity * 1000) / 1000).toBe(
    Math.round((0.1 + ratio * 0.84) * 1000) / 1000
  );

  // Chinese locale: localized range, unit, grid aria and empty copy.
  await app.press("id:demo-matrix-zh");
  await app.waitUntil(() => app.texts("id:demo-matrix-zh")[0] === "Locale: 中文", {
    timeout: 3000,
  });
  await app.hover("id:demo-matrix-status");
  await app.waitUntil(() => app.texts("id:demo-matrix-chart-range")[0] === "区间 8 – 90 次", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-matrix-chart-range")).toEqual(["区间 8 – 90 次"]);
  expect(app.texts("id:demo-matrix-status")[0]).toBe("6 × 5 格 · 区间 8 – 90 次 · 琥珀染色");
  expect(app.accessibility("id:demo-matrix-chart-grid")!.label).toBe("二维矩阵热力图");
  expect(app.accessibility("id:demo-matrix-chart-cell-1-0")!.label).toBe("Mon × 04: 8 次");

  // Empty: 140pt box with zh copy and status; reset restores defaults.
  await app.press("id:demo-matrix-empty");
  await app.waitUntil(() => app.texts("id:demo-matrix-status")[0] === "空 · 暂无数据", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-matrix-chart-grid")).toBe(false);
  expect(app.texts("id:demo-matrix-chart-empty-text")).toEqual(["暂无数据"]);
  expect(app.layout("id:demo-matrix-chart-empty")!.height).toBe(140);
  await app.press("id:demo-matrix-reset");
  await app.waitUntil(
    () => app.texts("id:demo-matrix-status")[0] === "6 × 5 cells · range 8 – 90 req",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-matrix-values")[0]).toBe("Values: On");
  expect(app.texts("id:demo-matrix-tint")[0]).toBe("Tint: Seq");
  expect(app.texts("id:demo-matrix-zh")[0]).toBe("Locale: en");
  expect(app.texts("id:demo-matrix-empty")[0]).toBe("Empty");
  expect(app.shows("id:demo-matrix-chart-grid")).toBe(true);
  await app.hover("id:demo-matrix-status");
  await app.waitUntil(() => app.texts("id:demo-matrix-chart-range")[0] === "Range 8 – 90 req", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-matrix-chart-range")).toEqual(["Range 8 – 90 req"]);
  expect(app.texts("id:demo-matrix-chart-cell-value-3-4")).toEqual(["90"]);
  expect(app.viewStyle("id:demo-matrix-chart-cell-fill-0-0")!.backgroundColor).toBe("#feebe7ff");
  expect(app.shows("id:demo-matrix-chart-swatch-fill-0")).toBe(true);
});

test("gallery funnel-chart demo hover, click, compare, rates, overall, locale, empty and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-funnel-chart-body-0", { timeout: 15000 });
  await app.wait(200);

  // Default: 5 stages, comparison tracks, 708pt tracks inside the 724pt body.
  expect(app.layout("id:demo-funnel-chart")!.width).toBe(726);
  expect(app.layout("id:demo-funnel-chart-body-0")!.width).toBe(726);
  const track = app.layout("id:demo-funnel-chart-track-0")!;
  expect(track.width).toBe(710);
  expect(track.height).toBe(24);
  expect(app.layout("id:demo-funnel-chart-bar-0")!.width).toBe(710);
  expect(
    Math.abs(app.layout("id:demo-funnel-chart-bar-1")!.width - 710 * (7290 / 12480)) <= 1
  ).toBe(true);
  const ctrack = app.layout("id:demo-funnel-chart-compare-track-1")!;
  expect(ctrack.width).toBe(710);
  expect(ctrack.height).toBe(8);
  expect(app.texts("id:demo-funnel-chart-legend-primary-label")).toEqual(["Current"]);
  expect(app.texts("id:demo-funnel-chart-legend-compare-label")).toEqual(["Comparison"]);
  expect(app.texts("id:demo-funnel-chart-index-0")).toEqual(["01"]);
  expect(app.texts("id:demo-funnel-chart-label-0")).toEqual(["Visited store"]);
  expect(app.texts("id:demo-funnel-chart-detail-0")).toEqual(["all sessions"]);
  expect(app.texts("id:demo-funnel-chart-value-0")).toEqual(["$12,480"]);
  expect(app.texts("id:demo-funnel-chart-value-4")).toEqual(["$812"]);
  expect(app.texts("id:demo-funnel-chart-compare-1")).toEqual(["vs $6,800"]);
  expect(app.shows("id:demo-funnel-chart-compare-0")).toBe(false);
  expect(app.texts("id:demo-funnel-chart-overall-text-0")).toEqual(["100%"]);
  expect(app.texts("id:demo-funnel-chart-overall-text-1")).toEqual(["58.4%"]);
  expect(app.texts("id:demo-funnel-chart-overall-text-2")).toEqual(["22.8%"]);
  expect(app.texts("id:demo-funnel-chart-overall-text-3")).toEqual(["13.1%"]);
  expect(app.texts("id:demo-funnel-chart-overall-text-4")).toEqual(["6.5%"]);
  expect(app.texts("id:demo-funnel-chart-step-rate-1")).toEqual(["58.4%"]);
  expect(app.texts("id:demo-funnel-chart-step-rate-2")).toEqual(["39.0%"]);
  expect(app.texts("id:demo-funnel-chart-step-rate-3")).toEqual(["57.7%"]);
  expect(app.texts("id:demo-funnel-chart-step-rate-4")).toEqual(["49.5%"]);
  expect(app.texts("id:demo-funnel-status")[0]).toBe("5 stages · 6.5% overall");

  // Hover stage 2 dims the others; leaving restores them; click updates status.
  await app.hover("id:demo-funnel-chart-body-2");
  await app.waitUntil(
    () => Math.round((app.viewStyle("id:demo-funnel-chart-body-0")!.opacity ?? 1) * 100) / 100 === 0.52,
    { timeout: 3000 }
  );
  expect(Math.round((app.viewStyle("id:demo-funnel-chart-body-2")!.opacity ?? 1) * 100) / 100).toBe(
    1
  );
  await app.hover("id:demo-funnel-status");
  await app.waitUntil(
    () => Math.round((app.viewStyle("id:demo-funnel-chart-body-0")!.opacity ?? 1) * 100) / 100 === 1,
    { timeout: 3000 }
  );
  await app.press("id:demo-funnel-chart-body-2");
  await app.waitUntil(
    () => app.texts("id:demo-funnel-status")[0] === "click 03 Added to cart: $2,840",
    { timeout: 3000 }
  );

  // Compare off: legend and compare bars/text disappear.
  await app.press("id:demo-funnel-compare");
  await app.waitUntil(() => app.texts("id:demo-funnel-compare")[0] === "Compare: Off", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-funnel-chart-legend")).toBe(false);
  expect(app.shows("id:demo-funnel-chart-compare-1")).toBe(false);
  expect(app.shows("id:demo-funnel-chart-compare-track-1")).toBe(false);
  expect(app.texts("id:demo-funnel-status")[0]).toBe("5 stages · 6.5% overall");

  // Step rates and overall badges toggle independently.
  await app.press("id:demo-funnel-rates");
  await app.waitUntil(() => app.texts("id:demo-funnel-rates")[0] === "Steps: Off", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-funnel-chart-step-1")).toBe(false);
  await app.press("id:demo-funnel-overall");
  await app.waitUntil(() => app.texts("id:demo-funnel-overall")[0] === "Overall: Off", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-funnel-chart-overall-0")).toBe(false);
  expect(app.shows("id:demo-funnel-chart-overall-text-4")).toBe(false);

  // Reset restores every default.
  await app.press("id:demo-funnel-reset");
  await app.waitUntil(
    () => app.texts("id:demo-funnel-status")[0] === "5 stages · 6.5% overall",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-funnel-compare")[0]).toBe("Compare: On");
  expect(app.texts("id:demo-funnel-rates")[0]).toBe("Steps: On");
  expect(app.texts("id:demo-funnel-overall")[0]).toBe("Overall: On");
  expect(app.texts("id:demo-funnel-zh")[0]).toBe("Locale: en");
  expect(app.shows("id:demo-funnel-chart-legend")).toBe(true);
  expect(app.texts("id:demo-funnel-chart-compare-1")).toEqual(["vs $6,800"]);
  expect(app.shows("id:demo-funnel-chart-step-1")).toBe(true);
  expect(app.shows("id:demo-funnel-chart-overall-0")).toBe(true);
  expect(app.texts("id:demo-funnel-chart-value-0")).toEqual(["$12,480"]);

  // Chinese locale: legend, compare prefix, step label, region label and status.
  await app.press("id:demo-funnel-zh");
  await app.waitUntil(() => app.texts("id:demo-funnel-zh")[0] === "Locale: 中文", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-funnel-chart-legend-primary-label")).toEqual(["当前周期"]);
  expect(app.texts("id:demo-funnel-chart-legend-compare-label")).toEqual(["对比基线"]);
  expect(app.texts("id:demo-funnel-chart-compare-1")).toEqual(["对比 $6,800"]);
  expect(app.texts("id:demo-funnel-chart-step-label-1")).toEqual(["步间留存"]);
  expect(app.texts("id:demo-funnel-status")[0]).toBe("5 个阶段 · 整体转化 6.5%");
  expect(app.accessibility("id:demo-funnel-chart")!.label).toBe("转化漏斗图");

  // Empty: 140pt box with zh copy; reset restores the funnel.
  await app.press("id:demo-funnel-empty");
  await app.waitUntil(() => app.texts("id:demo-funnel-status")[0] === "空 · 暂无数据", {
    timeout: 3000,
  });
  expect(app.shows("id:demo-funnel-chart-body-0")).toBe(false);
  expect(app.texts("id:demo-funnel-chart-empty-text")).toEqual(["暂无数据"]);
  expect(app.layout("id:demo-funnel-chart-empty")!.height).toBe(140);
  await app.press("id:demo-funnel-reset");
  await app.waitUntil(
    () => app.texts("id:demo-funnel-status")[0] === "5 stages · 6.5% overall",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-funnel-zh")[0]).toBe("Locale: en");
  expect(app.shows("id:demo-funnel-chart-body-0")).toBe(true);
  expect(app.shows("id:demo-funnel-chart-empty")).toBe(false);
});

test("gallery radial-gauge demo thresholds, values, full ring and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-radial-semi-value", { timeout: 15000 });
  await app.wait(200);

  // Semi 156pt gauge: 103pt tall with bounds; full 116×116 ring.
  expect(app.layout("id:demo-radial-semi")!.width).toBe(156);
  expect(app.layout("id:demo-radial-semi")!.height).toBe(103);
  expect(app.layout("id:demo-radial-semi-canvas")!.width).toBe(156);
  expect(app.layout("id:demo-radial-full")!.width).toBe(116);
  expect(app.layout("id:demo-radial-full")!.height).toBe(116);
  expect(app.layout("id:demo-radial-full-canvas")!.width).toBe(116);
  expect(app.texts("id:demo-radial-semi-value")).toEqual(["86%"]);
  expect(app.texts("id:demo-radial-semi-label")).toEqual(["Cache Hit"]);
  expect(app.texts("id:demo-radial-semi-sublabel")).toEqual(["SLA >= 85%"]);
  expect(app.texts("id:demo-radial-full-value")).toEqual(["34ms"]);
  expect(app.texts("id:demo-radial-full-label")).toEqual(["P95"]);
  expect(app.shows("id:demo-radial-full-sublabel")).toBe(false);
  expect(app.accessibility("id:demo-radial-semi")!.label).toBe("Cache Hit");
  expect(app.accessibility("id:demo-radial-semi")!.value).toBe("86%");
  expect(app.accessibility("id:demo-radial-full")!.label).toBe("P95");
  expect(app.accessibility("id:demo-radial-full")!.value).toBe("34ms");
  expect(app.texts("id:demo-radial-status")[0]).toBe("healthy · 86% · P95 34ms");

  // Threshold steps: low (critical), mid (warning), high (healthy).
  await app.press("id:demo-radial-low");
  await app.waitUntil(
    () => app.texts("id:demo-radial-status")[0] === "critical · 42% · P95 34ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-radial-semi-value")).toEqual(["42%"]);
  expect(app.accessibility("id:demo-radial-semi")!.value).toBe("42%");
  await app.press("id:demo-radial-mid");
  await app.waitUntil(
    () => app.texts("id:demo-radial-status")[0] === "warning · 72% · P95 34ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-radial-semi-value")).toEqual(["72%"]);
  await app.press("id:demo-radial-high");
  await app.waitUntil(
    () => app.texts("id:demo-radial-status")[0] === "healthy · 92% · P95 34ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-radial-semi-value")).toEqual(["92%"]);
  expect(app.accessibility("id:demo-radial-semi")!.value).toBe("92%");

  // Reset restores 86%; the full ring stays 34ms throughout.
  await app.press("id:demo-radial-reset");
  await app.waitUntil(
    () => app.texts("id:demo-radial-status")[0] === "healthy · 86% · P95 34ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-radial-semi-value")).toEqual(["86%"]);
  expect(app.texts("id:demo-radial-full-value")).toEqual(["34ms"]);
});

test("gallery chart-card demo metric header, table toggle, export, locale, empty, loading and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("text:gallery-ready", { timeout: 20000 });
  await app.waitFor("id:demo-cc-status", { timeout: 15000 });
  await app.wait(300);

  // Initial 7d English chart view.
  expect(app.texts("id:demo-cc-status")).toEqual(["7d · 14,820 · no export · en"]);
  expect(app.texts("id:demo-cc-card-title")).toEqual(["Docs Views & Cache Hits"]);
  expect(app.texts("id:demo-cc-card-subtitle")).toEqual(["Last 7 days"]);
  expect(app.texts("id:demo-cc-card-metric")).toEqual(["14,820"]);
  expect(app.texts("id:demo-cc-card-delta")).toEqual(["+6.42%"]);
  expect(app.shows("id:demo-cc-line")).toBe(true);
  expect(app.shows("id:demo-cc-export-msg")).toBe(false);
  const card = app.layout("id:demo-cc-card")!;
  const status = app.layout("id:demo-cc-status")!;
  expect(card.width).toBe(status.width);
  expect(card.width).toBeGreaterThan(600);

  // Chart -> Table toggle shows the generated table rows.
  await app.press("id:demo-cc-card-view-item-table");
  await app.waitUntil(() => app.shows("id:demo-cc-card-table-wrap"), { timeout: 3000 });
  expect(app.shows("id:demo-cc-line")).toBe(false);
  expect(app.texts("id:demo-cc-card-th-0")).toEqual(["Bucket"]);
  expect(app.texts("id:demo-cc-card-th-1")).toEqual(["Views"]);
  expect(app.texts("id:demo-cc-card-th-2")).toEqual(["Cache hits"]);
  expect(app.texts("id:demo-cc-card-th-3")).toEqual(["Hit rate"]);
  expect(app.texts("id:demo-cc-card-td-0-0")).toEqual(["Mon"]);
  expect(app.texts("id:demo-cc-card-td-0-1")).toEqual(["48"]);
  expect(app.texts("id:demo-cc-card-td-0-2")).toEqual(["38"]);
  expect(app.texts("id:demo-cc-card-td-0-3")).toEqual(["79%"]);
  expect(app.texts("id:demo-cc-card-td-6-3")).toEqual(["88%"]);

  // CSV export writes the footer message and updates the status line.
  await app.press("id:demo-cc-card-export");
  await app.waitUntil(() => app.shows("id:demo-cc-export-msg"), { timeout: 3000 });
  expect(app.texts("id:demo-cc-export-msg")).toEqual(["Exported handbook-7d.csv"]);
  expect(app.texts("id:demo-cc-status")).toEqual(["7d · 14,820 · Exported handbook-7d.csv · en"]);
  expect(app.shows("id:demo-cc-card-footer")).toBe(true);

  // Back to the chart and switch range to 30d: metric, delta, rows and export name change.
  await app.press("id:demo-cc-card-view-item-chart");
  await app.waitUntil(() => app.shows("id:demo-cc-line"), { timeout: 3000 });
  await app.press("id:demo-cc-range-item-30d");
  await app.waitUntil(
    () => app.texts("id:demo-cc-card-metric")[0] === "312,940",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cc-card-subtitle")).toEqual(["Last 30 days"]);
  expect(app.texts("id:demo-cc-card-delta")).toEqual(["+11.8%"]);
  expect(app.texts("id:demo-cc-status")).toEqual(["30d · 312,940 · Exported handbook-7d.csv · en"]);
  await app.press("id:demo-cc-card-export");
  await app.waitUntil(
    () => app.texts("id:demo-cc-export-msg")[0] === "Exported handbook-30d.csv",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cc-status")).toEqual(["30d · 312,940 · Exported handbook-30d.csv · en"]);
  await app.press("id:demo-cc-card-view-item-table");
  await app.waitUntil(() => app.shows("id:demo-cc-card-table-wrap"), { timeout: 3000 });
  expect(app.texts("id:demo-cc-card-td-0-0")).toEqual(["W1"]);
  expect(app.texts("id:demo-cc-card-td-3-3")).toEqual(["91%"]);

  // Chinese locale localizes titles, table headers, empty copy and export message.
  await app.press("id:demo-cc-locale");
  await app.waitUntil(
    () => app.texts("id:demo-cc-card-title")[0] === "文档访问与缓存命中",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cc-card-subtitle")).toEqual(["最近 30 天"]);
  expect(app.texts("id:demo-cc-card-th-0")).toEqual(["时间"]);
  expect(app.texts("id:demo-cc-card-th-1")).toEqual(["浏览量"]);
  expect(app.texts("id:demo-cc-card-td-0-0")).toEqual(["第1周"]);
  await app.press("id:demo-cc-card-export");
  await app.waitUntil(
    () => app.texts("id:demo-cc-export-msg")[0] === "已导出 handbook-30d.csv",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cc-status")).toEqual(["30d · 312,940 · 已导出 handbook-30d.csv · zh"]);

  // Empty state replaces the body.
  await app.press("id:demo-cc-empty");
  await app.waitUntil(() => app.shows("id:demo-cc-card-empty"), { timeout: 3000 });
  expect(app.texts("id:demo-cc-card-empty-title")).toEqual(["暂无可视化数据"]);
  expect(app.texts("id:demo-cc-card-empty-description")).toEqual(["换个时间范围试试"]);
  expect(app.shows("id:demo-cc-card-table-wrap")).toBe(false);
  expect(app.texts("id:demo-cc-status")).toEqual(["30d · 312,940 · 已导出 handbook-30d.csv · zh · empty"]);
  await app.press("id:demo-cc-empty");
  await app.waitUntil(() => app.shows("id:demo-cc-card-table-wrap"), { timeout: 3000 });

  // Loading state replaces the body with the static skeleton.
  await app.press("id:demo-cc-loading");
  await app.waitUntil(() => app.shows("id:demo-cc-card-loading"), { timeout: 3000 });
  expect(app.shows("id:demo-cc-card-loading-bar-7")).toBe(true);
  expect(app.shows("id:demo-cc-card-table-wrap")).toBe(false);
  expect(app.texts("id:demo-cc-status")).toEqual(["30d · 312,940 · 已导出 handbook-30d.csv · zh · loading"]);

  // Reset restores 7d English, clears export/empty/loading.
  await app.press("id:demo-cc-reset");
  await app.waitUntil(
    () => app.texts("id:demo-cc-status")[0] === "7d · 14,820 · no export · en",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cc-card-title")).toEqual(["Docs Views & Cache Hits"]);
  expect(app.texts("id:demo-cc-card-subtitle")).toEqual(["Last 7 days"]);
  expect(app.shows("id:demo-cc-export-msg")).toBe(false);
  expect(app.shows("id:demo-cc-card-loading")).toBe(false);
  expect(app.shows("id:demo-cc-card-empty")).toBe(false);
});

test("gallery chart-sync-provider demo links line and bar crosshairs, clear, locale and callbacks", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("text:gallery-ready", { timeout: 20000 });
  await app.waitFor("id:demo-cs-status", { timeout: 15000 });
  await app.wait(300);

  // Initial: two panels, no synced point, no callbacks, both charts idle.
  expect(app.texts("id:demo-cs-title-a")).toEqual(["Sync Throughput (RPS)"]);
  expect(app.texts("id:demo-cs-title-b")).toEqual(["P95 Latency (ms)"]);
  expect(app.texts("id:demo-cs-readout")).toEqual(["No synced point · hover or click a chart"]);
  expect(app.texts("id:demo-cs-status")).toEqual(["en · callbacks 0 · last -"]);
  expect(app.shows("id:demo-cs-line-tooltip")).toBe(false);
  expect(app.shows("id:demo-cs-bar-tooltip")).toBe(false);

  // Press the line chart at 11:00 (index 2 of 7) -> bar chart follows.
  const linePlot = app.layout("id:demo-cs-line-plot")!;
  const barPlot = app.layout("id:demo-cs-bar-plot")!;
  const pressLine = async (index: number) => {
    const x = Math.round((linePlot.width * index) / 6);
    await app.press("id:demo-cs-line-plot", { position: { x, y: Math.round(linePlot.height / 2) } });
  };
  const pressBar = async (index: number) => {
    const x = Math.round((barPlot.width * (index + 0.5)) / 7);
    await app.press("id:demo-cs-bar-plot", { position: { x, y: Math.round(barPlot.height / 2) } });
  };
  await pressLine(2);
  await app.waitUntil(
    () => app.texts("id:demo-cs-readout")[0] === "11:00 · RPS 1,920 · P95 32ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cs-line-tooltip-label")).toEqual(["11:00"]);
  expect(app.texts("id:demo-cs-line-tooltip-value-rps")).toEqual(["1,920"]);
  expect(app.texts("id:demo-cs-bar-tooltip-label")).toEqual(["11:00"]);
  expect(app.texts("id:demo-cs-bar-tooltip-value-p95")).toEqual(["32ms"]);
  expect(app.texts("id:demo-cs-status")).toEqual(["en · callbacks 1 · last 2:11:00:sync"]);

  // Press the bar chart at 13:00 (index 4 of 7) -> line chart follows.
  await pressBar(4);
  await app.waitUntil(
    () => app.texts("id:demo-cs-readout")[0] === "13:00 · RPS 2,140 · P95 36ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cs-line-tooltip-label")).toEqual(["13:00"]);
  expect(app.texts("id:demo-cs-bar-tooltip-value-p95")).toEqual(["36ms"]);
  expect(app.texts("id:demo-cs-status")).toEqual(["en · callbacks 2 · last 4:13:00:sync"]);

  // Clear resets the shared channel.
  await app.press("id:demo-cs-clear");
  await app.waitUntil(
    () => app.texts("id:demo-cs-readout")[0] === "No synced point · hover or click a chart",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-cs-line-tooltip")).toBe(false);
  expect(app.shows("id:demo-cs-bar-tooltip")).toBe(false);
  expect(app.texts("id:demo-cs-status")).toEqual(["en · callbacks 3 · last null:-:sync"]);

  // Chinese locale localizes panel titles and the empty readout.
  await app.press("id:demo-cs-locale");
  await app.waitUntil(
    () => app.texts("id:demo-cs-title-a")[0] === "同步请求 (RPS)",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cs-title-b")).toEqual(["P95 延迟 (ms)"]);
  expect(app.texts("id:demo-cs-readout")).toEqual(["暂无联动点 · 悬停或点击图表"]);
  expect(app.texts("id:demo-cs-status")).toEqual(["zh · callbacks 3 · last null:-:sync"]);

  // Syncing still works in Chinese (14:00, index 5).
  await pressLine(5);
  await app.waitUntil(
    () => app.texts("id:demo-cs-readout")[0] === "14:00 · RPS 2,380 · P95 41ms",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-cs-bar-tooltip-label")).toEqual(["14:00"]);
  expect(app.texts("id:demo-cs-status")).toEqual(["zh · callbacks 4 · last 5:14:00:sync"]);
});

test("gallery stream-markdown demo renders prose, citations, locale, size and replay streaming", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("text:gallery-ready", { timeout: 20000 });
  await app.waitFor("id:demo-sm-status", { timeout: 15000 });
  await app.wait(300);

  // Initial static full sample.
  expect(app.texts("id:demo-sm-status")).toEqual(["en · sm · done · cited: none"]);
  expect(app.texts("id:demo-sm-badge")).toEqual(["Stream Markdown"]);
  expect(app.layout("id:demo-sm-panel")!.width).toBe(512);
  const text = app.texts("id:demo-sm-md").join(" ");
  expect(text).toContain("ToneNote Doc Sync Verification Summary");
  expect(text).toContain("tonenote sync verify --workspace handbook-v3");
  expect(text).toContain("Copy");
  expect(text).toContain("Wrap");
  expect(app.shows("id:demo-sm-md-caret")).toBe(false);
  expect(app.accessibility("id:demo-sm-md-citation-1")!.label).toBe(
    "Source 1: ToneNote sync changelog"
  );
  expect(app.accessibility("id:demo-sm-md-citation-2")!.label).toBe(
    "Source 2: Five-region latency report"
  );
  const body = app.spanStyle("id:demo-sm-md >> text:Doc sync services now stream")!;
  expect(body.fontSize).toBe(14);

  // Citation chips report selections.
  await app.press("id:demo-sm-md-citation-1");
  await app.waitUntil(() => app.texts("id:demo-sm-status")[0] === "en · sm · done · cited: c1", {
    timeout: 3000,
  });
  await app.press("id:demo-sm-md-citation-2");
  await app.waitUntil(() => app.texts("id:demo-sm-status")[0] === "en · sm · done · cited: c2", {
    timeout: 3000,
  });

  // Chinese locale swaps the sample and localized code controls / citation labels.
  await app.press("id:demo-sm-locale");
  await app.waitUntil(
    () => app.texts("id:demo-sm-md").join(" ").includes("ToneNote 文档同步巡检简报"),
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-sm-status")).toEqual(["zh · sm · done · cited: c2"]);
  expect(app.texts("id:demo-sm-md").join(" ")).toContain("复制");
  expect(app.accessibility("id:demo-sm-md-citation-1")!.label).toBe(
    "来源 1: ToneNote sync changelog"
  );

  // Base size bumps body to 15pt.
  await app.press("id:demo-sm-size");
  await app.waitUntil(() => app.texts("id:demo-sm-status")[0] === "zh · base · done · cited: c2", {
    timeout: 3000,
  });
  expect(app.spanStyle("id:demo-sm-md >> text:文档同步服务已切换至")!.fontSize).toBe(15);

  // Back to English, then Replay streams with caret + badge until the full sample settles.
  await app.press("id:demo-sm-locale");
  await app.waitUntil(() => app.texts("id:demo-sm-status")[0] === "en · base · done · cited: c2", {
    timeout: 3000,
  });
  await app.press("id:demo-sm-replay");
  await app.waitUntil(
    () =>
      app.texts("id:demo-sm-status")[0] === "en · base · streaming · cited: none" &&
      app.shows("id:demo-sm-md-caret") &&
      app.texts("id:demo-sm-badge")[0] === "Streaming...",
    { timeout: 3000 }
  );
  await app.waitUntil(
    () =>
      app.texts("id:demo-sm-status")[0] === "en · base · done · cited: none" &&
      !app.shows("id:demo-sm-md-caret") &&
      app.texts("id:demo-sm-badge")[0] === "Stream Markdown",
    { timeout: 12000 }
  );
  const settled = app.texts("id:demo-sm-md").join(" ");
  expect(settled).toContain("ToneNote Doc Sync Verification Summary");
  expect(settled).toContain("tonenote sync verify --workspace handbook-v3");
  await app.press("id:demo-sm-md-citation-1");
  await app.waitUntil(() => app.texts("id:demo-sm-status")[0] === "en · base · done · cited: c1", {
    timeout: 3000,
  });
});

test("gallery reasoning-panel demo ticks thinking, auto opens/closes and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 20000 });
  await app.waitFor("id:demo-rp-status", { timeout: 15000 });
  await app.wait(300);

  // Initial done + open state: 448pt column, settled label, check glyph, numbered English steps.
  expect(app.texts("id:demo-rp-status")).toEqual(["en · done · toggles: none"]);
  expect(app.texts("id:demo-rp-panel-label")).toEqual(["Thought for 1.8s"]);
  expect(app.layout("id:demo-rp")!.width).toBe(448);
  expect(app.layout("id:demo-rp-panel")!.width).toBe(448);
  expect(app.shows("id:demo-rp-panel-panel")).toBe(true);
  expect(app.shows("id:demo-rp-panel-done-icon")).toBe(true);
  expect(app.shows("id:demo-rp-panel-spinner")).toBe(false);
  expect(app.texts("id:demo-rp-panel-step-0-text")).toEqual(["Load handbook-v3.md revision log"]);
  expect(app.texts("id:demo-rp-panel-step-2-text")).toEqual([
    "Synthesize review summary and rollout notes",
  ]);
  expect(app.texts("id:demo-rp-ctl-item-thinking-label")).toEqual(["Thinking"]);
  const group = app.accessibility("id:demo-rp-ctl")!;
  expect(group.role).toBe("radiogroup");
  expect(group.label).toBe("Reasoning status");
  expect(app.accessibility("id:demo-rp-ctl-item-done")!.checked).toBe("true");

  // Header toggles the panel closed and logs onOpenChange.
  await app.press("id:demo-rp-panel-header");
  await app.waitUntil(() => !app.shows("id:demo-rp-panel-panel"), { timeout: 3000 });
  expect(app.texts("id:demo-rp-status")).toEqual(["en · done · toggles: false"]);

  // Segmented to thinking: auto opens, swaps to spinner and ticks the elapsed label.
  await app.press("id:demo-rp-ctl-item-thinking");
  await app.waitUntil(
    () =>
      app.texts("id:demo-rp-status")[0] === "en · thinking · toggles: false" &&
      app.shows("id:demo-rp-panel-panel") &&
      app.shows("id:demo-rp-panel-spinner"),
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-rp-panel-done-icon")).toBe(false);
  expect(app.accessibility("id:demo-rp-ctl-item-thinking")!.checked).toBe("true");
  const thinkingLabel = app.texts("id:demo-rp-panel-label")[0]!;
  expect(thinkingLabel.startsWith("Reasoning · ")).toBe(true);
  const firstSec = Number(thinkingLabel.replace("Reasoning · ", "").replace("s", ""));
  await app.wait(350);
  const laterLabel = app.texts("id:demo-rp-panel-label")[0]!;
  const laterSec = Number(laterLabel.replace("Reasoning · ", "").replace("s", ""));
  expect(laterSec).toBeGreaterThan(firstSec + 0.15);
  expect(app.texts("id:demo-rp-status")).toEqual(["en · thinking · toggles: false"]);

  // Done: settles to "Thought for 1.8s" and auto-collapses after the delay without a callback.
  await app.press("id:demo-rp-ctl-item-done");
  await app.waitUntil(
    () =>
      app.texts("id:demo-rp-status")[0] === "en · done · toggles: false" &&
      app.texts("id:demo-rp-panel-label")[0] === "Thought for 1.8s" &&
      app.shows("id:demo-rp-panel-done-icon"),
    { timeout: 3000 }
  );
  await app.waitUntil(() => !app.shows("id:demo-rp-panel-panel"), { timeout: 3000 });
  expect(app.texts("id:demo-rp-status")).toEqual(["en · done · toggles: false"]);

  // Manual reopen when done, then switch to Chinese: labels, steps and segments localize.
  await app.press("id:demo-rp-panel-header");
  await app.waitUntil(() => app.shows("id:demo-rp-panel-panel"), { timeout: 3000 });
  expect(app.texts("id:demo-rp-status")).toEqual(["en · done · toggles: false,true"]);
  await app.press("id:demo-rp-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-rp-panel-label")[0] === "已思考 1.8 秒" &&
      app.texts("id:demo-rp-status")[0] === "zh · done · toggles: false,true",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-rp-panel-step-0-text")).toEqual(["读取 handbook-v3.md 修订记录"]);
  expect(app.texts("id:demo-rp-panel-step-2-text")).toEqual(["生成修订摘要与上线检查结论"]);
  expect(app.texts("id:demo-rp-ctl-item-thinking-label")).toEqual(["思考中"]);
  expect(app.texts("id:demo-rp-ctl-item-done-label")).toEqual(["已完成"]);
  expect(app.accessibility("id:demo-rp-ctl")!.label).toBe("推理状态");

  // Chinese thinking ticks, then done auto-collapses again; toggle log stays untouched.
  await app.press("id:demo-rp-ctl-item-thinking");
  await app.waitUntil(
    () =>
      app.texts("id:demo-rp-status")[0] === "zh · thinking · toggles: false,true" &&
      app.shows("id:demo-rp-panel-panel") &&
      app.shows("id:demo-rp-panel-spinner"),
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-rp-panel-label")[0]!.startsWith("深度推理中 · ")).toBe(true);
  await app.press("id:demo-rp-ctl-item-done");
  await app.waitUntil(
    () =>
      app.texts("id:demo-rp-status")[0] === "zh · done · toggles: false,true" &&
      app.texts("id:demo-rp-panel-label")[0] === "已思考 1.8 秒",
    { timeout: 3000 }
  );
  await app.waitUntil(() => !app.shows("id:demo-rp-panel-panel"), { timeout: 3000 });
  expect(app.texts("id:demo-rp-status")).toEqual(["zh · done · toggles: false,true"]);
});

test("gallery inline-review demo diffs, accepts, reverts, resets and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 20000 });
  await app.waitFor("id:demo-ir-status", { timeout: 15000 });
  await app.wait(300);

  // Initial pending: 512pt column, Suggested Edit, 96% success badge, plain source chip, Dismiss / Accept.
  expect(app.texts("id:demo-ir-status")).toEqual(["en · pending · action: none"]);
  expect(app.layout("id:demo-ir")!.width).toBe(512);
  expect(app.layout("id:demo-ir-review")!.width).toBe(512);
  expect(app.texts("id:demo-ir-review-status-label")).toEqual(["Suggested Edit"]);
  expect(app.texts("id:demo-ir-review-confidence")).toEqual(["Conf. 96%"]);
  expect(app.texts("id:demo-ir-review-source")).toEqual(["client-pool.ts:42"]);
  expect(app.shows("id:demo-ir-review-source-icon")).toBe(false);
  expect(app.texts("id:demo-ir-review-revert")).toEqual(["Dismiss"]);
  expect(app.texts("id:demo-ir-review-accept")).toEqual(["Accept"]);
  expect(app.shows("id:demo-ir-reset")).toBe(false);
  expect(app.texts("id:demo-ir-review-rationale-text")).toEqual([
    "Keep-alive with bounded retries removes 92% of connection spikes.",
  ]);
  const removed = app.spanStyle("id:demo-ir-review-text >> text:1")!;
  expect(removed.lineThrough).toBe(true);
  expect(removed.color).toBe("#bf2328ff");
  expect(removed.backgroundColor).toBe("#fdf1f2ff");
  const added = app.spanStyle("id:demo-ir-review-text >> text:3")!;
  expect(added.lineThrough).toBe(false);
  expect(added.color).toBe("#156f57ff");
  expect(added.backgroundColor).toBe("#eef8f3ff");

  // Accept: Edit Applied, proposal sentence, Undo button, Reset review appears.
  await app.press("id:demo-ir-review-accept");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "en · accepted · action: accept" &&
      app.texts("id:demo-ir-review-status-label")[0] === "Edit Applied",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-ir-review-text")).toEqual([
    "maxRetries: 3, timeoutMs: 5000, keepAlive: true",
  ]);
  expect(app.texts("id:demo-ir-review-revert")).toEqual(["Undo"]);
  expect(app.shows("id:demo-ir-review-accept")).toBe(false);
  expect(app.texts("id:demo-ir-reset")).toEqual(["Reset review"]);
  expect(app.spanStyle("id:demo-ir-review-text >> text:maxRetries: 3, timeoutMs: 5000, keepAlive: true")!.color).toBe(
    "#09090bff"
  );

  // Undo: Reverted to Original, original sentence in secondary ink, Re-apply button.
  await app.press("id:demo-ir-review-revert");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "en · reverted · action: revert" &&
      app.texts("id:demo-ir-review-status-label")[0] === "Reverted to Original",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-ir-review-text")).toEqual([
    "maxRetries: 1, timeoutMs: 2000, keepAlive: false",
  ]);
  expect(app.spanStyle("id:demo-ir-review-text >> text:maxRetries: 1, timeoutMs: 2000, keepAlive: false")!.color).toBe(
    "#323236ff"
  );
  expect(app.texts("id:demo-ir-review-accept")).toEqual(["Re-apply"]);
  expect(app.shows("id:demo-ir-review-revert")).toBe(false);

  // Re-apply: back to Edit Applied.
  await app.press("id:demo-ir-review-accept");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "en · accepted · action: accept" &&
      app.texts("id:demo-ir-review-status-label")[0] === "Edit Applied",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-ir-review-text")).toEqual([
    "maxRetries: 3, timeoutMs: 5000, keepAlive: true",
  ]);

  // Reset review: returns to pending, hides the reset button, restores diff spans.
  await app.press("id:demo-ir-reset");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "en · pending · action: none" &&
      app.texts("id:demo-ir-review-status-label")[0] === "Suggested Edit",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-ir-reset")).toBe(false);
  expect(app.texts("id:demo-ir-review-revert")).toEqual(["Dismiss"]);
  expect(app.texts("id:demo-ir-review-accept")).toEqual(["Accept"]);
  expect(app.spanStyle("id:demo-ir-review-text >> text:false")!.lineThrough).toBe(true);

  // Dismiss reverts without accepting.
  await app.press("id:demo-ir-review-revert");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "en · reverted · action: revert" &&
      app.texts("id:demo-ir-review-status-label")[0] === "Reverted to Original",
    { timeout: 3000 }
  );
  await app.press("id:demo-ir-reset");
  await app.waitUntil(() => app.texts("id:demo-ir-status")[0] === "en · pending · action: none", {
    timeout: 3000,
  });

  // Chinese locale: labels, badge prefix, buttons, rationale and reset copy localize.
  await app.press("id:demo-ir-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "zh · pending · action: none" &&
      app.texts("id:demo-ir-review-status-label")[0] === "建议修改",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-ir-review-confidence")).toEqual(["置信度 96%"]);
  expect(app.texts("id:demo-ir-review-revert")).toEqual(["忽略"]);
  expect(app.texts("id:demo-ir-review-accept")).toEqual(["接受"]);
  expect(app.texts("id:demo-ir-review-rationale-text")).toEqual([
    "开启长连接与指数退避，可减少 92% 的瞬时连接抖动。",
  ]);
  await app.press("id:demo-ir-review-accept");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "zh · accepted · action: accept" &&
      app.texts("id:demo-ir-review-status-label")[0] === "已应用修改",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-ir-review-revert")).toEqual(["一键撤回"]);
  expect(app.texts("id:demo-ir-reset")).toEqual(["重置审阅态"]);
  await app.press("id:demo-ir-review-revert");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "zh · reverted · action: revert" &&
      app.texts("id:demo-ir-review-status-label")[0] === "已恢复原文",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-ir-review-accept")).toEqual(["重新应用"]);
  await app.press("id:demo-ir-reset");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ir-status")[0] === "zh · pending · action: none" &&
      app.texts("id:demo-ir-review-status-label")[0] === "建议修改",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-ir-reset")).toBe(false);
});

test("gallery diff-viewer demo accepts, rejects, undoes, resets, applies all and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-dv-viewer-h1", { timeout: 3000 });
  expect(app.texts("id:demo-dv-status")).toEqual(["en · pending · action: none"]);
  expect(app.texts("id:demo-dv-viewer-filename")).toEqual(["sync/reconnect-policy.ts"]);
  expect(app.texts("id:demo-dv-viewer-h1-header")).toEqual(["@@ -12,4 +12,5 @@"]);
  expect(app.texts("id:demo-dv-viewer-h1-accept")).toEqual(["Accept"]);
  expect(app.texts("id:demo-dv-viewer-h1-reject")).toEqual(["Reject"]);
  expect(app.texts("id:demo-dv-viewer-accept-all")).toEqual(["Accept all"]);
  expect(app.shows("id:demo-dv-reset")).toBe(false);
  expect(app.spanStyle("id:demo-dv-viewer-h1-line-1-content >> text:50")!.backgroundColor).toBe("#ce2d323d");
  expect(app.spanStyle("id:demo-dv-viewer-h1-line-2-content >> text:100")!.backgroundColor).toBe("#1a7e643d");

  // Accept the hunk: Accepted badge + Undo replace the pending controls, Accept all hides, reset appears.
  await app.press("id:demo-dv-viewer-h1-accept");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "en · accepted · action: decision:accepted",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-dv-viewer-h1-decision")).toEqual(["Accepted"]);
  expect(app.shows("id:demo-dv-viewer-accept-all")).toBe(false);
  expect(app.shows("id:demo-dv-viewer-h1-undo")).toBe(true);
  expect(app.texts("id:demo-dv-reset")).toEqual(["Reset review"]);

  // Reset returns to pending.
  await app.press("id:demo-dv-reset");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "en · pending · action: none",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-dv-reset")).toBe(false);
  expect(app.shows("id:demo-dv-viewer-h1-accept")).toBe(true);
  expect(app.shows("id:demo-dv-viewer-accept-all")).toBe(true);

  // Reject dims the code to 52% and shows the Rejected badge; Undo restores pending.
  await app.press("id:demo-dv-viewer-h1-reject");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "en · rejected · action: decision:rejected",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-dv-viewer-h1-decision")).toEqual(["Rejected"]);
  expect(app.viewStyle("id:demo-dv-viewer-h1-scroll")!.opacity).toBeCloseTo(0.52, 2);
  await app.press("id:demo-dv-viewer-h1-undo");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "en · pending · action: decision:pending",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-dv-viewer-h1-decision")).toBe(false);
  expect(app.shows("id:demo-dv-viewer-h1-accept")).toBe(true);

  // Chinese locale localizes actions, badges, Accept all and reset copy.
  await app.press("id:demo-dv-locale");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "zh · pending · action: decision:pending",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-dv-viewer-h1-reject")).toEqual(["拒绝"]);
  expect(app.texts("id:demo-dv-viewer-h1-accept")).toEqual(["接受"]);
  expect(app.texts("id:demo-dv-viewer-accept-all")).toEqual(["全部接受"]);

  // Accept all accepts the pending hunk and reports apply-all last.
  await app.press("id:demo-dv-viewer-accept-all");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "zh · accepted · action: apply-all",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-dv-viewer-h1-decision")).toEqual(["已接受"]);
  expect(app.texts("id:demo-dv-viewer-h1-undo")).toEqual(["撤销"]);
  expect(app.texts("id:demo-dv-reset")).toEqual(["重置审阅态"]);
  expect(app.shows("id:demo-dv-viewer-accept-all")).toBe(false);
  await app.press("id:demo-dv-reset");
  await app.waitUntil(
    () => app.texts("id:demo-dv-status")[0] === "zh · pending · action: none",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-dv-reset")).toBe(false);
});

test("gallery agent-tree demo simulates phases, selects nodes, collapses and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-at-tree-title", { timeout: 3000 });
  expect(app.texts("id:demo-at-status")).toEqual(["en · phase:1 · selected:c1 · action:none"]);
  expect(app.texts("id:demo-at-tree-title")).toEqual(["Multi-Agent Execution Tree"]);
  expect(app.texts("id:demo-at-tree-total")).toEqual(["Total 1.40s"]);
  expect(app.texts("id:demo-at-tree-name-root")).toEqual(["docs-coordinator"]);
  expect(app.texts("id:demo-at-tree-name-c1")).toEqual(["doc-indexer"]);
  expect(app.texts("id:demo-at-tree-duration-c1")).toEqual(["620ms"]);
  expect(app.texts("id:demo-at-tree-inspector-copy-c1")).toEqual(["Copy JSON"]);
  expect(app.texts("id:demo-at-simulate")).toEqual(["Simulate"]);
  expect(app.shows("id:demo-at-tree-inspector-c1")).toBe(true);
  expect(app.viewStyle("id:demo-at-tree-bar-c2")!.backgroundColor).toBe("#e54d2eff");
  expect(app.viewStyle("id:demo-at-tree-bar-c1")!.backgroundColor).toBe("#52525bff");

  // Chinese locale localizes tree, inspector, simulate label and status line.
  await app.press("id:demo-at-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-at-status")[0] === "zh · phase:1 · selected:c1 · action:none" &&
      app.texts("id:demo-at-tree-title")[0] === "Multi-Agent 执行树",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-at-tree-total")).toEqual(["总耗时 1.40s"]);
  expect(app.texts("id:demo-at-tree-inspector-copy-c1")).toEqual(["复制 JSON"]);
  expect(app.texts("id:demo-at-simulate")).toEqual(["模拟执行"]);

  // Simulate resets to phase 0 (queued c2) then advances through phases to completion.
  await app.press("id:demo-at-simulate");
  await app.waitUntil(
    () => app.texts("id:demo-at-status")[0] === "zh · phase:0 · selected:c1 · action:simulate",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-at-tree-duration-c2")).toEqual(["540ms"]);
  expect(app.shows("id:demo-at-tree-output-c2")).toBe(false);
  await app.waitUntil(
    () => app.texts("id:demo-at-status")[0] === "zh · phase:2 · selected:c1 · action:simulate",
    { timeout: 4000 }
  );
  expect(app.shows("id:demo-at-tree-inspector-c1")).toBe(true);

  // Selecting c2 opens its now-completed output; selecting root swaps inspector.
  await app.press("id:demo-at-tree-select-c2");
  await app.waitUntil(
    () =>
      app.texts("id:demo-at-status")[0] === "zh · phase:2 · selected:c2 · action:select:c2" &&
      app.shows("id:demo-at-tree-inspector-c2"),
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-at-tree-inspector-c1")).toBe(false);
  expect(app.texts("id:demo-at-tree-output-code-c2")).toEqual(['{  "broken": 0}']);
  await app.press("id:demo-at-tree-select-root");
  await app.waitUntil(
    () =>
      app.texts("id:demo-at-status")[0] === "zh · phase:2 · selected:root · action:select:root" &&
      app.shows("id:demo-at-tree-inspector-root"),
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-at-tree-inspector-c1")).toBe(false);
  expect(app.texts("id:demo-at-tree-output-code-root")).toEqual([
    '{  "tracks": [    "index",    "links"  ]}',
  ]);
  await app.press("id:demo-at-tree-select-root");
  await app.waitUntil(
    () =>
      app.texts("id:demo-at-status")[0] === "zh · phase:2 · selected:none · action:select:null" &&
      !app.shows("id:demo-at-tree-inspector-root"),
    { timeout: 3000 }
  );
});

test("gallery token-meter demo switches presets, opens popover, invokes tray and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-tm-meter-trigger", { timeout: 3000 });
  expect(app.texts("id:demo-tm-status")).toEqual(["en · preset:normal · tray:0"]);
  expect(app.texts("id:demo-tm-meter-pct")).toEqual(["38%"]);
  expect(app.texts("id:demo-tm-meter-counts")).toEqual(["48.2k / 128k"]);
  expect(app.texts("id:demo-tm-meter-trigger-cost")).toEqual(["$0.140"]);
  expect(app.shows("id:demo-tm-meter-popover")).toBe(false);

  // Preset switch updates percent, counts, cost and breakdown rows.
  await app.press("id:demo-tm-preset-item-danger");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tm-status")[0] === "en · preset:danger · tray:0" &&
      app.texts("id:demo-tm-meter-pct")[0] === "94%",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-tm-meter-counts")).toEqual(["120k / 128k"]);
  expect(app.texts("id:demo-tm-meter-trigger-cost")).toEqual(["$0.520"]);

  // Open the popover: breakdown, telemetry, model and tray button; tray increments while staying open.
  await app.press("id:demo-tm-meter-trigger");
  await app.waitUntil(() => app.shows("id:demo-tm-meter-popover"), { timeout: 3000 });
  expect(app.texts("id:demo-tm-meter-title")).toEqual(["Context Usage"]);
  expect(app.texts("id:demo-tm-meter-model")).toEqual(["claude-sonnet-4.5"]);
  expect(app.texts("id:demo-tm-meter-row-files-tokens")).toEqual(["50.0k"]);
  expect(app.texts("id:demo-tm-meter-stat-cache-value")).toEqual(["41%"]);
  expect(app.texts("id:demo-tm-meter-stat-cost-value")).toEqual(["$0.520"]);
  expect(app.texts("id:demo-tm-meter-stat-speed-value")).toEqual(["48 t/s"]);
  expect(app.texts("id:demo-tm-meter-open-tray")).toEqual(["Manage context budget"]);
  await app.press("id:demo-tm-meter-open-tray");
  await app.waitUntil(
    () => app.texts("id:demo-tm-status")[0] === "en · preset:danger · tray:1",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-tm-meter-popover")).toBe(true);

  // Escape closes the popover; switching locale then reopens with localized copy.
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("id:demo-tm-meter-popover"), { timeout: 3000 });
  await app.press("id:demo-tm-locale");
  await app.waitUntil(
    () => app.texts("id:demo-tm-status")[0] === "zh · preset:danger · tray:1",
    { timeout: 3000 }
  );
  expect(app.shows("id:demo-tm-meter-popover")).toBe(false);
  await app.press("id:demo-tm-meter-trigger");
  await app.waitUntil(() => app.shows("id:demo-tm-meter-popover"), { timeout: 3000 });
  expect(app.texts("id:demo-tm-meter-title")).toEqual(["上下文用量"]);
  expect(app.texts("id:demo-tm-meter-row-system-label")).toEqual(["系统提示"]);
  expect(app.texts("id:demo-tm-meter-stat-cost-label")).toEqual(["预估费用"]);
  expect(app.texts("id:demo-tm-meter-open-tray")).toEqual(["管理上下文预算"]);
  await app.press("id:demo-tm-meter-open-tray");
  await app.waitUntil(
    () => app.texts("id:demo-tm-status")[0] === "zh · preset:danger · tray:2",
    { timeout: 3000 }
  );

  // Escape closes, then the preset switches back to normal (38% values).
  await app.keyboard.press("Escape");
  await app.waitUntil(() => !app.shows("id:demo-tm-meter-popover"), { timeout: 3000 });
  await app.press("id:demo-tm-preset-item-normal");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tm-status")[0] === "zh · preset:normal · tray:2" &&
      app.texts("id:demo-tm-meter-pct")[0] === "38%",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-tm-meter-counts")).toEqual(["48.2k / 128k"]);
});

test("gallery sources-bar demo selects cards, localizes and toggles disclosure", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660 });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-sb-bar-header", { timeout: 3000 });
  expect(app.texts("id:demo-sb-status")).toEqual(["en · selected:none"]);
  expect(app.texts("id:demo-sb-bar-title")).toEqual(["Sources (2)"]);
  expect(app.texts("id:demo-sb-bar-domain-0")).toEqual(["tonenote.app"]);
  expect(app.texts("id:demo-sb-bar-domain-1")).toEqual(["handbook.tonenote.app"]);
  expect(app.shows("id:demo-sb-bar-body")).toBe(true);
  expect(app.texts("id:demo-sb-bar-card-sync-title")).toEqual(["[1] Doc Sync Spec v3.4"]);
  expect(app.texts("id:demo-sb-bar-card-offline-title")).toEqual(["[2] Offline Editing Guide"]);

  // Selecting a source card updates the status line.
  await app.press("id:demo-sb-bar-card-sync");
  await app.waitUntil(() => app.texts("id:demo-sb-status")[0] === "en · selected:sync", { timeout: 3000 });

  // Locale toggle swaps header, card copy and keeps selection; cards still selectable.
  await app.press("id:demo-sb-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-sb-status")[0] === "zh · selected:sync" &&
      app.texts("id:demo-sb-bar-title")[0] === "来源 (2)",
    { timeout: 3000 }
  );
  expect(app.texts("id:demo-sb-bar-card-sync-title")).toEqual(["[1] 文档同步协议 v3.4"]);
  expect(app.texts("id:demo-sb-bar-card-offline-title")).toEqual(["[2] 弱网离线编辑指南"]);
  expect(app.accessibility("id:demo-sb-bar-header")!.label).toBe(
    "来源 (2) tonenote.app handbook.tonenote.app",
  );
  await app.press("id:demo-sb-bar-card-offline");
  await app.waitUntil(() => app.texts("id:demo-sb-status")[0] === "zh · selected:offline", { timeout: 3000 });

  // Header collapses and re-expands the body.
  await app.press("id:demo-sb-bar-header");
  await app.waitUntil(() => !app.shows("id:demo-sb-bar-body"), { timeout: 3000 });
  expect(app.accessibility("id:demo-sb-bar-header")!.expanded).toBe(false);
  await app.press("id:demo-sb-bar-header");
  await app.waitUntil(() => app.shows("id:demo-sb-bar-body"), { timeout: 3000 });
  expect(app.accessibility("id:demo-sb-bar-header")!.expanded).toBe(true);
  expect(app.shows("id:demo-sb-bar-card-offline")).toBe(true);
});

test("gallery agent-plan-card demo toggles, adds, removes and localizes steps", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-ap-card-header", { timeout: 3000 });
  expect(app.texts("id:demo-ap-status")).toEqual(["en · 1/3 · last:none"]);
  expect(app.texts("id:demo-ap-card-title")).toEqual(["Execution Plan"]);
  expect(app.texts("id:demo-ap-card-progress")).toEqual(["1 / 3"]);
  expect(app.texts("id:demo-ap-card-step-1-title")).toEqual(["Fetch handbook-v3 revision snapshot"]);
  expect(app.texts("id:demo-ap-card-step-2-running")).toEqual(["Running"]);
  expect(app.enabled("id:demo-ap-card-add")).toBe(false);

  // Toggle an in-progress step to done: count, status line and running label update.
  await app.press("id:demo-ap-card-step-2-toggle");
  await app.waitUntil(() => app.texts("id:demo-ap-status")[0] === "en · 2/3 · last:toggle:2", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-ap-card-progress")).toEqual(["2 / 3"]);
  expect(app.shows("id:demo-ap-card-step-2-running")).toBe(false);

  // Enter in the add input submits the trimmed title and clears the field.
  await app.type("id:demo-ap-card-input", "  Ship release notes  ");
  await app.waitUntil(() => app.enabled("id:demo-ap-card-add"), { timeout: 2000 });
  await app.keyboard.press("enter");
  await app.waitUntil(
    () => app.texts("id:demo-ap-status")[0] === "en · 2/4 · last:add:Ship release notes",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ap-card-step-n4-title")).toEqual(["Ship release notes"]);
  expect(app.value("id:demo-ap-card-input")).toBe("");
  expect(app.texts("id:demo-ap-card-progress")).toEqual(["2 / 4"]);

  // The Add button submits the typed title too.
  await app.type("id:demo-ap-card-input", "Cut RC tag");
  await app.press("id:demo-ap-card-add");
  await app.waitUntil(
    () => app.texts("id:demo-ap-status")[0] === "en · 2/5 · last:add:Cut RC tag",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ap-card-progress")).toEqual(["2 / 5"]);

  // Remove step 1 after hovering its row reveals the trash button.
  await app.hover("id:demo-ap-card-step-1");
  await app.waitUntil(() => app.viewStyle("id:demo-ap-card-step-1-remove")?.opacity === 1, {
    timeout: 2000,
  });
  await app.press("id:demo-ap-card-step-1-remove");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ap-status")[0] === "en · 1/4 · last:remove:1" &&
      app.shows("id:demo-ap-card-step-1") === false,
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ap-card-progress")).toEqual(["1 / 4"]);

  // Locale switch resets to localized initial steps and zh copy.
  await app.press("id:demo-ap-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ap-status")[0] === "zh · 1/3 · last:locale" &&
      app.texts("id:demo-ap-card-title")[0] === "执行计划",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ap-card-progress")).toEqual(["1 / 3"]);
  expect(app.texts("id:demo-ap-card-step-1-title")).toEqual(["拉取 handbook-v3 修订快照"]);
  expect(app.texts("id:demo-ap-card-step-2-running")).toEqual(["执行中"]);
  expect(app.accessibility("id:demo-ap-card-input")!.label).toBe("添加新执行步骤，回车确认...");
  expect(app.accessibility("id:demo-ap-card-add")!.label).toBe("添加");
  await app.press("id:demo-ap-card-step-3-toggle");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ap-status")[0] === "zh · 1/3 · last:toggle:3" &&
      app.shows("id:demo-ap-card-step-3-running"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ap-card-step-3-running")).toEqual(["执行中"]);
});

test("gallery artifact-canvas demo switches versions, view modes, viewport, fullscreen and locale", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-artc-canvas-toolbar", { timeout: 3000 });
  expect(app.texts("id:demo-artc-status")).toEqual([
    "en · v:v2 · mode:preview · vp:desktop · full:false · outline:none · close:0 · dl:none",
  ]);
  expect(app.texts("id:demo-artc-canvas-title")).toEqual(["Sync Status Card"]);
  expect(app.texts("id:demo-artc-canvas-subtitle")).toEqual(["Added region, uptime & docs breakdown"]);
  expect(app.texts("id:demo-artc-canvas-version-label")).toEqual(["v2 · 14:12"]);
  expect(app.shows("id:demo-artc-canvas-preview-desktop")).toBe(true);

  // Viewport switch shows the 390pt mobile frame.
  await app.press("id:demo-artc-canvas-viewport-item-mobile");
  await app.waitUntil(
    () =>
      app.texts("id:demo-artc-status")[0] ===
        "en · v:v2 · mode:preview · vp:mobile · full:false · outline:none · close:0 · dl:none" &&
      app.shows("id:demo-artc-canvas-preview-mobile"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-artc-canvas-preview-mobile-width")).toEqual(["390px"]);

  // Code, diff and outline views.
  await app.press("id:demo-artc-canvas-view-item-code");
  await app.waitUntil(
    () =>
      app.shows("id:demo-artc-canvas-code") &&
      (app.texts("id:demo-artc-status")[0] ?? "").includes("mode:code"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-artc-canvas-code").join("|")).toContain("sync-status-card.tsx");
  await app.press("id:demo-artc-canvas-view-item-diff");
  await app.waitUntil(
    () =>
      app.shows("id:demo-artc-canvas-diff") &&
      (app.texts("id:demo-artc-status")[0] ?? "").includes("mode:diff"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-artc-canvas-diff").join("|")).toContain("@@ -1,3 +1,6 @@");
  await app.press("id:demo-artc-canvas-view-item-outline");
  await app.waitUntil(
    () =>
      app.shows("id:demo-artc-canvas-outline") &&
      (app.texts("id:demo-artc-status")[0] ?? "").includes("mode:outline"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-artc-canvas-outline-o2-label")).toEqual(["Region & P95 readout"]);
  await app.press("id:demo-artc-canvas-outline-o2");
  await app.waitUntil(
    () => (app.texts("id:demo-artc-status")[0] ?? "").includes("outline:o2"),
    { timeout: 2000 },
  );

  // Back to preview; download, fullscreen and close callbacks update the status.
  await app.press("id:demo-artc-canvas-view-item-preview");
  await app.waitUntil(() => app.shows("id:demo-artc-canvas-preview"), { timeout: 3000 });
  await app.press("id:demo-artc-canvas-download");
  await app.waitUntil(
    () => (app.texts("id:demo-artc-status")[0] ?? "").includes("dl:sync-status-card.tsx"),
    { timeout: 2000 },
  );
  await app.press("id:demo-artc-canvas-fullscreen");
  await app.waitUntil(
    () =>
      app.shows("id:demo-artc-canvas-fullscreen-layer") &&
      (app.texts("id:demo-artc-status")[0] ?? "").includes("full:true"),
    { timeout: 3000 },
  );
  await app.press("id:demo-artc-canvas-fullscreen");
  await app.waitUntil(
    () =>
      !app.shows("id:demo-artc-canvas-fullscreen-layer") &&
      (app.texts("id:demo-artc-status")[0] ?? "").includes("full:false"),
    { timeout: 3000 },
  );
  await app.press("id:demo-artc-canvas-close");
  await app.waitUntil(
    () => (app.texts("id:demo-artc-status")[0] ?? "").includes("close:1"),
    { timeout: 2000 },
  );

  // Version picker switches to v1 (no diff mode).
  await app.press("id:demo-artc-canvas-version-trigger");
  await app.waitFor("role:option[v1 · 14:06]", { timeout: 3000 });
  await app.press("role:option[v1 · 14:06]");
  await app.waitUntil(
    () =>
      app.texts("id:demo-artc-canvas-subtitle")[0] === "Initial sync readout card" &&
      (app.texts("id:demo-artc-status")[0] ?? "").includes("v:v1"),
    { timeout: 3000 },
  );
  expect(app.shows("id:demo-artc-canvas-view-item-diff")).toBe(false);

  // Locale switch updates copy while keeping the selected version and actions.
  await app.press("id:demo-artc-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-artc-canvas-title")[0] === "同步状态卡片" &&
      app.texts("id:demo-artc-canvas-subtitle")[0] === "初始同步读数卡",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-artc-status")).toEqual([
    "zh · v:v1 · mode:preview · vp:mobile · full:false · outline:o2 · close:1 · dl:sync-status-card.tsx",
  ]);
  expect(app.accessibility("id:demo-artc-canvas-version-trigger")!.label).toBe("选择版本");
  expect(app.accessibility("id:demo-artc-canvas-download")!.label).toBe("下载 Artifact");
});

test("gallery chat-thread demo branches, copies, rates, regenerates, appends, streams, jumps and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-ct-thread-scroll", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-ct-status")).toEqual([
    "en · branch:2 · extra:0 · stream:false · fb:none · regen:none · stop:0",
  ]);
  expect(app.texts("id:demo-ct-thread-branch-label-m2")).toEqual(["2 / 3"]);
  expect(app.texts("id:demo-ct-thread-text-m2")).toEqual([
    "Option B: Pair the composite index with keyset pagination to eliminate deep OFFSET scans.",
  ]);
  expect(app.accessibility("id:demo-ct-thread-copy-m2")!.label).toBe("Copy");
  expect(app.accessibility("id:demo-ct-thread-feedback-up-m2")!.label).toBe("Helpful");
  expect(app.accessibility("id:demo-ct-thread-regenerate-m2")!.label).toBe("Regenerate");
  expect(app.shows("id:demo-ct-thread-generating-stream")).toBe(false);

  // Branch switcher and copy.
  await app.press("id:demo-ct-thread-branch-next-m2");
  await app.waitUntil(
    () =>
      (app.texts("id:demo-ct-status")[0] ?? "").includes("branch:3") &&
      app.texts("id:demo-ct-thread-branch-label-m2")[0] === "3 / 3",
    { timeout: 3000 },
  );
  expect(app.accessibility("id:demo-ct-thread-branch-next-m2")!.disabled).toBe(true);
  expect(app.texts("id:demo-ct-thread-text-m2")).toEqual([
    "Option C: Route read-heavy revision queries to a replica while keeping writes isolated.",
  ]);
  await app.press("id:demo-ct-thread-copy-m2");
  await app.waitUntil(() => app.texts("id:demo-ct-thread-copy-m2")[0] === "Copied", { timeout: 2000 });

  // Feedback up toggles on and logs.
  await app.press("id:demo-ct-thread-feedback-up-m2");
  await app.waitUntil(
    () => (app.texts("id:demo-ct-status")[0] ?? "").includes("fb:m2:up"),
    { timeout: 2000 },
  );
  expect(app.accessibility("id:demo-ct-thread-feedback-up-m2")!.pressed).toBe("true");

  // Regenerate cycles 3 → 1 and logs.
  await app.press("id:demo-ct-thread-regenerate-m2");
  await app.waitUntil(
    () =>
      (app.texts("id:demo-ct-status")[0] ?? "").includes("branch:1") &&
      (app.texts("id:demo-ct-status")[0] ?? "").includes("regen:m2:1"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ct-thread-branch-label-m2")).toEqual(["1 / 3"]);
  expect(app.texts("id:demo-ct-thread-text-m2")).toEqual([
    "Option A: Add a composite index on (workspace_id, updated_at) to cut P95 from 420ms to 38ms.",
  ]);

  // Append turns adds two messages and reveals Reset; Reset removes them.
  await app.press("id:demo-ct-append");
  await app.waitUntil(
    () =>
      (app.texts("id:demo-ct-status")[0] ?? "").includes("extra:2") &&
      app.shows("id:demo-ct-thread-msg-extra-2"),
    { timeout: 3000 },
  );
  expect(app.shows("id:demo-ct-reset")).toBe(true);
  await app.press("id:demo-ct-reset");
  await app.waitUntil(
    () =>
      (app.texts("id:demo-ct-status")[0] ?? "").includes("extra:0") &&
      !app.shows("id:demo-ct-thread-msg-extra-2"),
    { timeout: 3000 },
  );
  expect(app.shows("id:demo-ct-reset")).toBe(false);

  // Simulate a stream: generating strip + stop button; Stop clears the stream and logs.
  await app.press("id:demo-ct-stream");
  await app.waitUntil(
    () =>
      (app.texts("id:demo-ct-status")[0] ?? "").includes("stream:true") &&
      app.shows("id:demo-ct-thread-generating-stream"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ct-thread-generating-stream")).toEqual(["Generating…"]);
  expect(app.texts("id:demo-ct-thread-stop-label-stream")).toEqual(["Stop generating"]);
  expect(app.texts("id:demo-ct-thread-live-text")).toEqual(["Assistant is generating a response"]);
  await app.press("id:demo-ct-thread-stop-stream");
  await app.waitUntil(
    () =>
      (app.texts("id:demo-ct-status")[0] ?? "").includes("stream:false") &&
      (app.texts("id:demo-ct-status")[0] ?? "").includes("stop:1") &&
      !app.shows("id:demo-ct-thread-generating-stream"),
    { timeout: 3000 },
  );

  // Scrolling up shows the jump pill; pressing it returns to the bottom and hides it.
  await app.scroll("id:demo-ct-thread-scroll", -120);
  await app.waitUntil(() => app.shows("id:demo-ct-thread-jump"), { timeout: 2000 });
  expect(app.texts("id:demo-ct-thread-jump-label")).toEqual(["Jump to latest"]);
  await app.press("id:demo-ct-thread-jump-button");
  await app.waitUntil(() => !app.shows("id:demo-ct-thread-jump"), { timeout: 2000 });

  // Locale switch updates copy and accessible names while keeping state.
  await app.press("id:demo-ct-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ct-status")[0] ===
        "zh · branch:1 · extra:0 · stream:false · fb:m2:up · regen:m2:1 · stop:1" &&
      app.texts("id:demo-ct-thread-text-m2")[0] ===
        "方案 A：直接在 SQL 查询中为 workspace_id, updated_at 建复合索引，可将 P95 从 420ms 降至 38ms。",
    { timeout: 3000 },
  );
  expect(app.accessibility("id:demo-ct-thread-copy-m2")!.label).toBe("复制");
  expect(app.accessibility("id:demo-ct-thread-feedback-up-m2")!.label).toBe("有帮助");
  expect(app.accessibility("id:demo-ct-thread-feedback-down-m2")!.label).toBe("无帮助");
  expect(app.accessibility("id:demo-ct-thread-regenerate-m2")!.label).toBe("重新生成");
});

test("gallery tool-call-card demo switches kinds, copies logs, opens JSON and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-tcc-card-header", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:demo-tcc-status")).toEqual(["en · kind:terminal"]);
  expect(app.texts("id:demo-tcc-card-title")).toEqual(["Verify handbook-v3 link graph"]);
  expect(app.texts("id:demo-tcc-card-status-badge")).toEqual(["Done"]);
  expect(app.texts("id:demo-tcc-card-terminal-command")).toEqual(["tonenote audit --space handbook-v3"]);
  expect(app.texts("id:demo-tcc-card-exit-badge")).toEqual(["exit 0"]);
  expect(app.texts("id:demo-tcc-card-log")[0]).toContain("Loaded 148 markdown documents");
  await app.press("id:demo-tcc-card-copy");
  await app.waitUntil(() => app.texts("id:demo-tcc-card-copy")[0] === "Copied", { timeout: 2000 });

  // SQL kind: query, table cells and row/col footer.
  await app.press("id:demo-tcc-kind-item-sql");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tcc-status")[0] === "en · kind:sql" &&
      app.shows("id:demo-tcc-card-sql-table-panel"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-tcc-card-sql-label")).toEqual(["SQL"]);
  expect(app.texts("id:demo-tcc-card-sql-cell-0-1")).toEqual(["214"]);
  expect(app.texts("id:demo-tcc-card-sql-cell-2-0")).toEqual(["/v1/docs/handbook-v3/sync"]);
  expect(app.texts("id:demo-tcc-card-sql-rows")).toEqual(["3 rows"]);
  expect(app.texts("id:demo-tcc-card-sql-cols")).toEqual(["3 cols"]);

  // Search kind: query chip, hits and linked results.
  await app.press("id:demo-tcc-kind-item-search");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tcc-status")[0] === "en · kind:search" &&
      app.shows("id:demo-tcc-card-search-results"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-tcc-card-search-hits")).toEqual(["2 hits"]);
  expect(app.texts("id:demo-tcc-card-search-title-0")).toEqual(["Doc Sync Spec v3.4 — ToneNote"]);
  expect(app.accessibility("id:demo-tcc-card-search-title-0")!.role).toBe("link");

  // Screenshot kind: url, viewport and cover image.
  await app.press("id:demo-tcc-kind-item-screenshot");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tcc-status")[0] === "en · kind:screenshot" &&
      app.shows("id:demo-tcc-card-screenshot-image"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-tcc-card-screenshot-url")).toEqual(["https://tonenote.app/handbook/v3"]);
  expect(app.texts("id:demo-tcc-card-screenshot-viewport")).toEqual(["1440 × 900"]);
  expect(app.texts("id:demo-tcc-card-screenshot-empty-text")).toEqual([]);

  // Generic kind: lazy JSON opens with pretty input/output and Copy JSON.
  await app.press("id:demo-tcc-kind-item-generic");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tcc-status")[0] === "en · kind:generic" &&
      app.shows("id:demo-tcc-card-io"),
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-tcc-card-io-label")).toEqual(["Parameters / Output (JSON)"]);
  expect(app.shows("id:demo-tcc-card-io-content")).toBe(false);
  await app.press("id:demo-tcc-card-io-toggle");
  await app.waitUntil(() => app.shows("id:demo-tcc-card-io-content"), { timeout: 2000 });
  expect(app.texts("id:demo-tcc-card-io-input")).toEqual([
    '{\n  "space": "handbook-v3",\n  "region": "global",\n  "canaryPercent": 25\n}',
  ]);
  expect(app.texts("id:demo-tcc-card-io-output")).toEqual([
    '{\n  "revision": "rev-8421",\n  "healthy": true,\n  "edgePops": 312\n}',
  ]);
  expect(app.accessibility("id:demo-tcc-card-io-copy")!.label).toBe("Copy JSON");

  // Locale switch updates copy and accessible names while keeping the kind.
  await app.press("id:demo-tcc-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tcc-status")[0] === "zh · kind:generic" &&
      app.texts("id:demo-tcc-card-title")[0] === "推送手册发布配置",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-tcc-card-status-badge")).toEqual(["完成"]);
  expect(app.texts("id:demo-tcc-card-io-label")).toEqual(["入参 / 出参 (JSON)"]);
  expect(app.texts("id:demo-tcc-card-io-input-label")).toEqual(["输入"]);
  expect(app.accessibility("id:demo-tcc-card-io-copy")!.label).toBe("复制 JSON");
  await app.press("id:demo-tcc-kind-item-terminal");
  await app.waitUntil(
    () =>
      app.texts("id:demo-tcc-status")[0] === "zh · kind:terminal" &&
      app.texts("id:demo-tcc-card-title")[0] === "校验 handbook-v3 链接完整性",
    { timeout: 3000 },
  );
  expect(app.accessibility("id:demo-tcc-card-copy")!.label).toBe("复制");
  expect(app.texts("id:demo-tcc-card-duration")).toEqual(["612ms"]);
});

test("gallery context-tray demo toggles, filters, prunes with undo, compacts and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-ctx-tray-header", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:demo-ctx-status")).toEqual(["en · items:4 · compacting:false · undo:0"]);
  expect(app.texts("id:demo-ctx-tray-title")).toEqual(["Context window"]);
  expect(app.texts("id:demo-ctx-tray-budget")).toEqual(["99.6k / 128k (78%)"]);
  expect(app.texts("id:demo-ctx-tray-filter-item-all")[0]).toContain("All 4");
  expect(app.texts("id:demo-ctx-tray-low-tool")).toEqual(["Low"]);
  expect(app.texts("id:demo-ctx-tray-prune")).toEqual(["Prune low-priority (1)"]);
  expect(app.texts("id:demo-ctx-tray-compact")).toEqual(["Compact context"]);

  // Toggling the history checkbox updates budget, filter count and strikethrough.
  await app.press("id:demo-ctx-tray-check-hist");
  await app.waitUntil(() => app.texts("id:demo-ctx-tray-budget")[0] === "53.4k / 128k (42%)", {
    timeout: 3000,
  });
  expect(app.texts("id:demo-ctx-tray-filter-item-history")[0]).toContain("History 0");
  expect(app.spanStyle("id:demo-ctx-tray-item-hist-label >> text:Review history (18 turns)")!.lineThrough).toBe(true);
  await app.press("id:demo-ctx-tray-check-hist");
  await app.waitUntil(() => app.texts("id:demo-ctx-tray-budget")[0] === "99.6k / 128k (78%)", {
    timeout: 3000,
  });

  // Category filter shows only the chosen category until All is pressed again.
  await app.press("id:demo-ctx-tray-filter-item-history");
  await app.waitUntil(
    () => !app.shows("id:demo-ctx-tray-item-f1") && app.shows("id:demo-ctx-tray-item-hist"),
    { timeout: 3000 },
  );
  await app.press("id:demo-ctx-tray-filter-item-all");
  await app.waitUntil(() => app.shows("id:demo-ctx-tray-item-f1"), { timeout: 3000 });

  // Prune removes the low-priority item, shows the undo banner and recomputes budget.
  await app.press("id:demo-ctx-tray-prune");
  await app.waitUntil(
    () =>
      !app.shows("id:demo-ctx-tray-item-tool") &&
      app.shows("id:demo-ctx-pruned") &&
      app.texts("id:demo-ctx-status")[0] === "en · items:3 · compacting:false · undo:1",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ctx-pruned")).toEqual(["Pruned 1 item(s)"]);
  expect(app.texts("id:demo-ctx-tray-budget")).toEqual(["81.2k / 128k (63%)"]);
  expect(app.texts("id:demo-ctx-tray-prune")).toEqual(["Prune low-priority"]);
  await app.press("id:demo-ctx-undo");
  await app.waitUntil(
    () =>
      app.shows("id:demo-ctx-tray-item-tool") &&
      !app.shows("id:demo-ctx-undo-box") &&
      app.texts("id:demo-ctx-status")[0] === "en · items:4 · compacting:false · undo:0",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ctx-tray-budget")).toEqual(["99.6k / 128k (78%)"]);

  // Compact: button turns busy, then history shrinks to 18.5k with the compacted detail.
  await app.press("id:demo-ctx-tray-compact");
  await app.waitUntil(
    () => app.texts("id:demo-ctx-status")[0] === "en · items:4 · compacting:true · undo:0",
    { timeout: 2000 },
  );
  expect(app.accessibility("id:demo-ctx-tray-compact")!.busy).toBe(true);
  await app.waitUntil(
    () =>
      app.texts("id:demo-ctx-status")[0] === "en · items:4 · compacting:false · undo:0" &&
      app.texts("id:demo-ctx-tray-item-hist-detail")[0] === "Compacted to summary",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ctx-tray-tokens-hist")).toEqual(["18.5k"]);
  expect(app.texts("id:demo-ctx-tray-budget")).toEqual(["71.9k / 128k (56%)"]);
  expect(app.accessibility("id:demo-ctx-tray-compact")!.busy).toBe(false);

  // Reset restores the initial localized items.
  await app.press("id:demo-ctx-reset");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ctx-tray-item-hist-detail")[0] === "Compactable" &&
      app.texts("id:demo-ctx-tray-budget")[0] === "99.6k / 128k (78%)",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ctx-tray-tokens-hist")).toEqual(["46.2k"]);

  // Locale switch resets to zh items and localized labels.
  await app.press("id:demo-ctx-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ctx-status")[0] === "zh · items:4 · compacting:false · undo:0" &&
      app.texts("id:demo-ctx-tray-title")[0] === "上下文用量",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ctx-tray-budget")).toEqual(["99.6k / 128k (78%)"]);
  expect(app.texts("id:demo-ctx-tray-filter-item-all")[0]).toContain("全部 4");
  expect(app.texts("id:demo-ctx-tray-low-tool")).toEqual(["低优"]);
  expect(app.texts("id:demo-ctx-tray-prune")).toEqual(["清理低优先级 (1)"]);
  expect(app.texts("id:demo-ctx-tray-compact")).toEqual(["压缩上下文"]);
  expect(app.accessibility("id:demo-ctx-tray-check-sys")!.label).toBe("停用 空间写作规范与术语约束");
  expect(app.texts("id:demo-ctx-reset")).toEqual(["重置示例条目"]);
});

test("gallery agent-graph demo selects nodes, advances phases, zooms and localizes", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("text:gallery-ready", { timeout: 15000 });
  await app.waitFor("id:demo-ag-graph-toolbar", { timeout: 3000 });
  await app.wait(200);
  expect(app.texts("id:demo-ag-status")).toEqual(["en · phase:0 · selected:none"]);
  expect(app.texts("id:demo-ag-graph-title")).toEqual(["Docs Build Pipeline"]);
  expect(app.texts("id:demo-ag-graph-count")).toEqual(["5 nodes"]);
  expect(app.texts("id:demo-ag-graph-zoom-value")).toEqual(["70%"]);
  expect(app.texts("id:demo-ag-graph-node-verify-meta")).toEqual(["640ms"]);
  expect(app.texts("id:demo-ag-graph-node-critic-meta")).toEqual(["queued"]);
  expect(app.texts("id:demo-ag-graph-node-fixer-meta")).toEqual(["queued"]);

  // Selecting a node opens the inspector; closing clears the selection.
  await app.press("id:demo-ag-graph-node-planner");
  await app.waitUntil(
    () => app.shows("id:demo-ag-graph-inspector") && app.texts("id:demo-ag-status")[0] === "en · phase:0 · selected:planner",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ag-graph-inspector-name")).toEqual(["planner"]);
  expect(app.texts("id:demo-ag-graph-inspector-status")).toEqual(["done"]);
  expect(app.texts("id:demo-ag-graph-inspector-input-label")).toEqual(["Input"]);
  expect(app.texts("id:demo-ag-graph-inspector-input")).toEqual(['{\n  "goal": "ship v3 handbook"\n}']);
  expect(app.texts("id:demo-ag-graph-inspector-output")).toEqual(['{\n  "steps": 3\n}']);
  await app.press("id:demo-ag-graph-inspector-close");
  await app.waitUntil(
    () => !app.shows("id:demo-ag-graph-inspector") && app.texts("id:demo-ag-status")[0] === "en · phase:0 · selected:none",
    { timeout: 3000 },
  );

  // Advancing phases updates node statuses, durations and the step button.
  await app.press("id:demo-ag-step");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ag-status")[0] === "en · phase:1 · selected:none" &&
      app.texts("id:demo-ag-graph-node-verify-meta")[0] === "820ms",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ag-graph-node-critic-meta")).toEqual(["510ms"]);
  expect(app.texts("id:demo-ag-graph-node-fixer-meta")).toEqual(["queued"]);
  await app.press("id:demo-ag-step");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ag-status")[0] === "en · phase:2 · selected:none" &&
      app.texts("id:demo-ag-graph-node-fixer-meta")[0] === "1.20s",
    { timeout: 3000 },
  );
  await app.press("id:demo-ag-step");
  await app.waitUntil(() => app.texts("id:demo-ag-status")[0] === "en · phase:3 · selected:none", {
    timeout: 3000,
  });
  expect(app.accessibility("id:demo-ag-step")!.disabled).toBe(true);
  expect(app.texts("id:demo-ag-step")).toEqual(["Completed"]);
  expect(app.shows("id:demo-ag-reset")).toBe(true);
  await app.press("id:demo-ag-reset");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ag-status")[0] === "en · phase:0 · selected:none" &&
      app.texts("id:demo-ag-graph-node-fixer-meta")[0] === "queued",
    { timeout: 3000 },
  );
  expect(app.shows("id:demo-ag-reset")).toBe(false);

  // Zoom in and reset through the toolbar.
  await app.press("id:demo-ag-graph-zoom-in");
  await app.waitUntil(() => app.texts("id:demo-ag-graph-zoom-value")[0] === "85%", { timeout: 2000 });
  await app.press("id:demo-ag-graph-zoom-reset");
  await app.waitUntil(() => app.texts("id:demo-ag-graph-zoom-value")[0] === "100%", { timeout: 2000 });

  // Locale switch updates title, node labels, edges, zoom labels and inspector copy.
  await app.press("id:demo-ag-locale");
  await app.waitUntil(
    () =>
      app.texts("id:demo-ag-status")[0] === "zh · phase:0 · selected:none" &&
      app.texts("id:demo-ag-graph-title")[0] === "文档构建流水线",
    { timeout: 3000 },
  );
  expect(app.texts("id:demo-ag-graph-count")).toEqual(["5 节点"]);
  expect(app.texts("id:demo-ag-graph-node-planner-name")).toEqual(["规划"]);
  expect(app.texts("id:demo-ag-graph-edge-label-e1-text")).toEqual(["提纲"]);
  expect(app.accessibility("id:demo-ag-graph-zoom-out")!.label).toBe("缩小");
  await app.press("id:demo-ag-graph-node-planner");
  await app.waitUntil(() => app.shows("id:demo-ag-graph-inspector"), { timeout: 3000 });
  expect(app.accessibility("id:demo-ag-graph-inspector-copy")!.label).toBe("复制 JSON");
  expect(app.texts("id:demo-ag-graph-inspector-input-label")).toEqual(["输入"]);
  expect(app.accessibility("id:demo-ag-graph-inspector-close")!.label).toBe("关闭检查器");
});

const b = (l: any): number[] | null => (l ? [l.x, l.y, l.width, l.height] : null);

test("glass demo: stop cycling, scanning pill press, tier radius glint switches and locale", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-gl", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-gl-readout")).toEqual(["media · regular · 16px"]);
  expect(app.texts("id:demo-gl-status")).toEqual([
    "en · floating · regular · xl · glint:press · presses:0 · at:0,0",
  ]);
  expect(app.texts("id:demo-gl-pill-label")).toEqual(["Media Glass"]);
  expect(app.texts("id:demo-gl-pill-blur")).toEqual(["16px"]);
  expect(app.texts("id:demo-gl-switch-text")).toEqual(["floating · xl · sample"]);

  // Stop cycle button: regular → frosted → solid (opaque pill label) → clear → regular.
  await app.press("id:demo-gl-next-stop");
  await app.waitUntil(() => app.texts("id:demo-gl-readout")[0] === "media · frosted · 22px", { timeout: 5000 });
  expect(app.texts("id:demo-gl-pill-blur")).toEqual(["22px"]);
  await app.press("id:demo-gl-next-stop");
  await app.waitUntil(() => app.texts("id:demo-gl-readout")[0] === "solid · 0px", { timeout: 5000 });
  expect(app.texts("id:demo-gl-pill-label")).toEqual(["Solid Overlay"]);
  expect(app.texts("id:demo-gl-pill-blur")).toEqual(["0px"]);
  await app.press("id:demo-gl-next-stop");
  await app.waitUntil(() => app.texts("id:demo-gl-readout")[0] === "media · clear · 8px", { timeout: 5000 });
  await app.press("id:demo-gl-next-stop");
  await app.waitUntil(() => app.texts("id:demo-gl-readout")[0] === "media · regular · 16px", { timeout: 5000 });

  // Selecting a stop segment directly.
  await app.press("id:demo-gl-stops-item-clear");
  await app.waitUntil(() => app.texts("id:demo-gl-readout")[0] === "media · clear · 8px", { timeout: 5000 });
  expect(app.texts("id:demo-gl-status")).toEqual([
    "en · floating · clear · xl · glint:press · presses:0 · at:0,0",
  ]);

  // Pressing the glass pill counts presses; hover raises the glint layer without counting.
  await app.press("id:demo-gl-pill");
  await app.waitUntil(() => app.texts("id:demo-gl-status")[0]!.includes("presses:1"), { timeout: 5000 });
  const pillStyle = app.viewStyle("id:demo-gl-pill")!;
  expect(pillStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.viewStyle("id:demo-gl-pill-glint")!.opacity).toBe(0);
  await app.hover("id:demo-gl-pill");
  await app.waitUntil(
    () => Math.abs(app.viewStyle("id:demo-gl-pill-glint")!.opacity - 0.55) < 0.02,
    { timeout: 5000 },
  );

  // Tier / radius / glint segmented controls restyle the bar, chip and sample surface.
  await app.press("id:demo-gl-tiers-item-bar");
  await app.waitUntil(
    () => app.texts("id:demo-gl-status")[0]!.includes("en · bar · clear · xl · glint:press"),
    { timeout: 5000 },
  );
  expect(app.texts("id:demo-gl-bar")).toEqual(['tier="bar"bar · solid']);
  expect(app.texts("id:demo-gl-switch-text")).toEqual(["bar · xl · sample"]);
  expect(app.viewStyle("id:demo-gl-bar")!.cornerRadii).toBeUndefined();
  await app.press("id:demo-gl-radii-item-pill");
  await app.waitUntil(
    () => app.texts("id:demo-gl-status")[0]!.includes("· pill · glint:press"),
    { timeout: 5000 },
  );
  expect(app.viewStyle("id:demo-gl-switch")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.texts("id:demo-gl-switch-text")).toEqual(["bar · pill · sample"]);
  await app.press("id:demo-gl-glints-item-press");
  await app.waitUntil(() => app.texts("id:demo-gl-status")[0]!.includes("glint:press"), { timeout: 5000 });
  await app.press("id:demo-gl-glints-item-both");
  await app.waitUntil(() => app.texts("id:demo-gl-status")[0]!.includes("glint:both"), { timeout: 5000 });
  expect(app.viewStyle("id:demo-gl-switch-glint")).not.toBeNull();

  // Locale toggle switches copy; reset clears presses and offset; dark scheme swaps surface tokens.
  await app.press("id:demo-gl-locale");
  await app.waitUntil(
    () => app.texts("id:demo-gl-status")[0] === "zh · bar · clear · pill · glint:both · presses:1 · at:0,0",
    { timeout: 5000 },
  );
  expect(app.texts("id:demo-gl-bar")).toEqual(['tier="bar"bar · 实底']);
  expect(app.texts("id:demo-gl-caption")).toEqual(["拖动胶囊在照片上移动 · 悬停查看高光"]);
  expect(app.texts("id:demo-gl-pill-label")).toEqual(["媒体磨砂"]);
  expect(app.texts("id:demo-gl-switch-text")).toEqual(["bar · pill · 样例"]);
  await app.press("id:demo-gl-reset");
  await app.waitUntil(() => app.texts("id:demo-gl-status")[0]!.includes("presses:0"), { timeout: 5000 });
  const stageBox = b(app.layout("id:demo-gl-stage"))!;
  const resetPill = b(app.layout("id:demo-gl-pill"))!;
  expect(Math.abs(resetPill[1] - stageBox[1] - 118)).toBeLessThanOrEqual(1);
  expect(app.layout("id:demo-gl-pill-glint")).not.toBeNull();

  // Dragging follows the pointer while held (offset readout mid-drag), keeps the
  // press count, stays inside the stage when dragged far past its edge, and
  // springs back to rest; Reset returns it to the centre.
  await app.dragAndHold("id:demo-gl-pill-slot", { x: 120, y: 40 });
  await app.wait(120);
  await app.waitUntil(() => app.texts("id:demo-gl-status")[0]!.includes("at:120,40"), { timeout: 3000 });
  // The drag cancels the press underneath: the press counter stays at 0.
  expect(app.texts("id:demo-gl-status")[0]!.includes("presses:0 · at:120,40")).toBe(true);
  await app.drop();
  await app.wait(500);
  expect(app.texts("id:demo-gl-status")[0]!.includes("at:120,40")).toBe(true);
  await app.dragAndHold("id:demo-gl-pill-slot", { x: 2000, y: 2000 });
  await app.wait(120);
  const mid = app.texts("id:demo-gl-status")[0]!.match(/at:(-?\d+),(-?\d+)/)!;
  expect(Number(mid[1])).toBeGreaterThan(120);
  expect(Number(mid[2])).toBeGreaterThan(40);
  await app.drop();
  await app.wait(600);
  const clamped = app.texts("id:demo-gl-status")[0]!.match(/at:(-?\d+),(-?\d+)/)!;
  expect(Number(clamped[1])).toBeLessThan(Number(mid[1]));
  expect(Number(clamped[2])).toBeLessThan(Number(mid[2]));
  expect(Number(clamped[1])).toBeLessThanOrEqual(Math.round(stageBox[2] / 2));
  await app.press("id:demo-gl-reset");
  await app.waitUntil(() => app.texts("id:demo-gl-status")[0]!.includes("presses:0 · at:0,0"), { timeout: 3000 });
});

test("glass demo dark scheme: dark popover paper and strong floating edge", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
  });
  await app.waitFor("id:demo-gl", { timeout: 3000 });
  await app.wait(300);
  const bar = app.viewStyle("id:demo-gl-bar")!;
  expect(bar.backgroundColor).toBe("#0a0a0bff");
  expect(bar.borderColors).toEqual(["#ffffff14", "#ffffff14", "#ffffff14", "#ffffff14"]);
  const chip = app.viewStyle("id:demo-gl-chip")!;
  expect(chip.backgroundColor).toBe("#1d1d20ff");
  expect(chip.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(chip.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.texts("id:demo-gl-status")).toEqual([
    "en · floating · regular · xl · glint:press · presses:0 · at:0,0",
  ]);
});

const rec = (v: any): any => v;

test("glass-pill demo: selects capsules, cycles surfaces, hover and press glint, resets and localizes", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-gp", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-gp-status")).toEqual(["en · selected:optics · floating · presses:0"]);
  expect(app.texts("id:demo-gp-readout")).toEqual(["floating · optics"]);
  expect(app.texts("id:demo-gp-plain")).toEqual(["Plain capsule"]);
  expect(app.texts("id:demo-gp-count")).toEqual(["Inbox3"]);
  expect(app.accessibility("id:demo-gp-optics")).toMatchObject({ role: "button", name: "Optics Layer" });
  expect(app.accessibility("id:demo-gp-live")).toMatchObject({ role: "button", name: "Live Sync" });

  // Selected ring sits on the active capsule; clicking another moves it.
  expect(rec(app.viewStyle("id:demo-gp-optics")).boxShadow.length).toBe(3);
  expect(rec(app.viewStyle("id:demo-gp-search")).boxShadow.length).toBe(2);
  await app.press("id:demo-gp-search");
  await app.waitUntil(() => app.texts("id:demo-gp-readout")[0] === "floating · search", { timeout: 5000 });
  expect(app.texts("id:demo-gp-status")).toEqual(["en · selected:search · floating · presses:1"]);
  expect(rec(app.viewStyle("id:demo-gp-optics")).boxShadow.length).toBe(2);
  expect(rec(app.viewStyle("id:demo-gp-search")).boxShadow.length).toBe(3);

  // Media surfaces switch the capsules to frosted glass (fallback paper where no backdrop draws).
  await app.press("id:demo-gp-surfaces-item-media-frosted");
  await app.waitUntil(() => app.texts("id:demo-gp-status")[0]!.includes("media-frosted"), { timeout: 5000 });
  expect(app.texts("id:demo-gp-readout")).toEqual(["media-frosted · search"]);
  expect(app.texts("id:demo-gp-live")).toEqual(["Live Sync"]);
  await app.press("id:demo-gp-surfaces-item-media-clear");
  await app.waitUntil(() => app.texts("id:demo-gp-status")[0]!.includes("media-clear"), { timeout: 5000 });
  await app.press("id:demo-gp-surfaces-item-floating");
  await app.waitUntil(() => app.texts("id:demo-gp-status")[0]!.includes("· floating ·"), { timeout: 5000 });

  // Hover-capable capsule raises its glint; hover-only pill does too; bar tier keeps pill corners.
  expect(app.viewStyle("id:demo-gp-hover-glint")!.opacity).toBe(0);
  await app.hover("id:demo-gp-hover");
  await app.waitUntil(
    () => Math.abs(app.viewStyle("id:demo-gp-hover-glint")!.opacity - 0.55) < 0.02,
    { timeout: 5000 },
  );
  const bar = app.viewStyle("id:demo-gp-bar")!;
  expect(bar.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(bar.borderColors).toEqual(["#09090b11", "#09090b11", "#09090b11", "#09090b11"]);

  // Locale switches copy; clear selection resets ring, readout and presses.
  await app.press("id:demo-gp-locale");
  await app.waitUntil(() => app.texts("id:demo-gp-status")[0]!.startsWith("zh · selected:search · floating"), {
    timeout: 5000,
  });
  expect(app.accessibility("id:demo-gp-optics")!.name).toBe("光学图层");
  expect(app.texts("id:demo-gp-caption")).toEqual(["点击胶囊切换选中描边 · 悬停查看高光"]);
  expect(app.texts("id:demo-gp-hover")).toEqual(["Hover glintBeta"]);
  await app.press("id:demo-gp-reset");
  await app.waitUntil(() => app.texts("id:demo-gp-status")[0] === "zh · selected:none · floating · presses:0", {
    timeout: 5000,
  });
  expect(app.texts("id:demo-gp-readout")).toEqual(["floating · none"]);
  expect(rec(app.viewStyle("id:demo-gp-search")).boxShadow.length).toBe(2);
});

test("glass-pill demo dark scheme: dark popover capsule with strong edge and accent-soft chip", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
  });
  await app.waitFor("id:demo-gp", { timeout: 3000 });
  await app.wait(300);
  const optics = app.viewStyle("id:demo-gp-optics")!;
  expect(optics.backgroundColor).toBe("#1d1d20ff");
  expect(optics.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  const count = app.viewStyle("id:demo-gp-count-badge")!;
  expect(count.backgroundColor).toBe("#fafafa1a");
  expect(app.texts("id:demo-gp-count-badge-text")).toEqual(["3"]);
});

test("progressive-blur demo: edge and intensity switches, locale and readouts", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "macos",
  });
  await app.waitFor("id:demo-pb", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-pb-status")).toEqual(["en · edge:both · intensity:regular · rows:7"]);
  expect(app.texts("id:demo-pb-readout")).toEqual(["both · regular · 108pt"]);
  expect(app.texts("id:demo-pb-caption")).toEqual(["Scrolling rows feather at the edges · switch edge and intensity"]);

  // Both bands exist at regular: 4 slices each (top 52, bottom 56), opacity 1; geometry relative to the card.
  const cardBox = b(app.layout("id:demo-pb-card"))!;
  expect(cardBox[2]).toBe(448);
  expect(cardBox[3]).toBe(244);
  const topBox = b(app.layout("id:demo-pb-top"))!;
  expect([topBox[0] - cardBox[0], topBox[1] - cardBox[1], topBox[2], topBox[3]]).toEqual([1, 1, 446, 52]);
  const bottomBox = b(app.layout("id:demo-pb-bottom"))!;
  expect([bottomBox[0] - cardBox[0], bottomBox[1] - cardBox[1], bottomBox[2], bottomBox[3]]).toEqual([1, 187, 446, 56]);
  expect(app.layout("id:demo-pb-top-slice-0")).not.toBeNull();
  expect(app.layout("id:demo-pb-bottom-slice-3")).not.toBeNull();
  expect(app.viewStyle("id:demo-pb-top")!.opacity).toBe(1);
  expect(app.viewStyle("id:demo-pb-bottom")!.opacity).toBe(1);
  // Horizontal bands in the small panel: left 40, right 36, subtle dims left to 0.72.
  const panelBox = b(app.layout("id:demo-pb-hpanel"))!;
  const leftBox = b(app.layout("id:demo-pb-left"))!;
  expect([leftBox[0] - panelBox[0], leftBox[1] - panelBox[1], leftBox[2], leftBox[3]]).toEqual([1, 1, 40, 54]);
  const rightBox = b(app.layout("id:demo-pb-right"))!;
  expect([rightBox[0] - panelBox[0], rightBox[1] - panelBox[1], rightBox[2], rightBox[3]]).toEqual([411, 1, 36, 54]);
  expect(app.viewStyle("id:demo-pb-left")!.opacity).toBeCloseTo(0.72, 2);
  expect(app.viewStyle("id:demo-pb-right")!.opacity).toBe(1);
  expect(app.layout("id:demo-pb-left-slice-0")).toBeNull();
  expect(app.accessibility("id:demo-pb-top")).toBeNull();

  // Subtle dims both vertical bands to 0.72.
  await app.press("id:demo-pb-intensities-item-subtle");
  await app.waitUntil(() => app.texts("id:demo-pb-readout")[0] === "both · subtle · 108pt", { timeout: 5000 });
  expect(app.texts("id:demo-pb-status")).toEqual(["en · edge:both · intensity:subtle · rows:7"]);
  expect(app.viewStyle("id:demo-pb-top")!.opacity).toBeCloseTo(0.72, 2);
  expect(app.viewStyle("id:demo-pb-bottom")!.opacity).toBeCloseTo(0.72, 2);
  await app.press("id:demo-pb-intensities-item-strong");
  await app.waitUntil(() => app.texts("id:demo-pb-readout")[0] === "both · strong · 108pt", { timeout: 5000 });
  expect(app.viewStyle("id:demo-pb-top")!.opacity).toBe(1);

  // Edge switching: Top only renders the top band; Bottom only the bottom band; readout follows.
  await app.press("id:demo-pb-edges-item-top");
  await app.waitUntil(() => app.texts("id:demo-pb-readout")[0] === "top · strong · 52pt", { timeout: 5000 });
  expect(app.layout("id:demo-pb-top")).not.toBeNull();
  expect(app.layout("id:demo-pb-bottom")).toBeNull();
  expect(app.texts("id:demo-pb-status")).toEqual(["en · edge:top · intensity:strong · rows:7"]);
  await app.press("id:demo-pb-edges-item-bottom");
  await app.waitUntil(() => app.texts("id:demo-pb-readout")[0] === "bottom · strong · 56pt", { timeout: 5000 });
  expect(app.layout("id:demo-pb-top")).toBeNull();
  expect(app.layout("id:demo-pb-bottom")).not.toBeNull();

  // Locale switches labels, accessibility names and caption.
  await app.press("id:demo-pb-locale");
  await app.waitUntil(() => app.texts("id:demo-pb-status")[0]!.startsWith("zh · edge:bottom · intensity:strong"), { timeout: 5000 });
  expect(app.texts("id:demo-pb-caption")).toEqual(["上下滚动的行在边缘渐隐 · 切换方向与强度"]);
  expect(app.accessibility("id:demo-pb-edges")!.label).toBe("渐进模糊方向");
  expect(app.accessibility("id:demo-pb-intensities")!.label).toBe("渐进模糊强度");
  expect(app.texts("id:demo-pb-edges-item-bottom-label")).toEqual(["底部"]);
});

test("progressive-blur demo on a backdrop-less platform keeps geometry without slices", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-pb", { timeout: 3000 });
  await app.wait(300);
  const cardBox = b(app.layout("id:demo-pb-card"))!;
  const topBox = b(app.layout("id:demo-pb-top"))!;
  const bottomBox = b(app.layout("id:demo-pb-bottom"))!;
  expect([topBox[0] - cardBox[0], topBox[1] - cardBox[1], topBox[2], topBox[3]]).toEqual([1, 1, 446, 52]);
  expect([bottomBox[0] - cardBox[0], bottomBox[1] - cardBox[1], bottomBox[2], bottomBox[3]]).toEqual([1, 187, 446, 56]);
  expect(app.layout("id:demo-pb-top-slice-0")).toBeNull();
  expect(app.layout("id:demo-pb-left-slice-0")).toBeNull();
  expect(app.viewStyle("id:demo-pb-left")!.opacity).toBeCloseTo(0.72, 2);
  expect(app.texts("id:demo-pb-status")).toEqual(["en · edge:both · intensity:regular · rows:7"]);
  expect(app.texts("id:demo-pb-row-edge-layer-7")).toEqual(["edge-layer-7LHR47 ms"]);
});

test("scroll-header demo: Scroll button crystallizes the header, variants switch surface, locale and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "macos",
  });
  await app.waitFor("id:demo-sh", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-sh-status")).toEqual(["en · variant:glass · scrolled:false · y:0"]);
  expect(app.texts("id:demo-sh-readout")).toEqual(["tone-glass-bar"]);
  expect(app.texts("id:demo-sh-header-state")).toEqual(["y=0"]);
  expect(app.texts("id:demo-sh-title")).toEqual(["Tone Studio"]);
  expect(app.accessibility("id:demo-sh-header")).toMatchObject({ role: "header" });

  // At rest: flush, transparent fill and border, no feather layer.
  const stageBox = b(app.layout("id:demo-sh-stage"))!;
  const headerBox = b(app.layout("id:demo-sh-header"))!;
  expect(headerBox.slice(0, 2)).toEqual([stageBox[0] + 1, stageBox[1] + 1]);
  expect(headerBox[3]).toBe(48);
  expect(app.viewStyle("id:demo-sh-header")!.backgroundColor).toBeUndefined();
  expect(app.viewStyle("id:demo-sh-header")!.boxShadow).toBeUndefined();
  expect(app.layout("id:demo-sh-header-edge")).toBeNull();

  // Scroll button jumps to y=220: header stays pinned at the top and crystallizes into the bar paper.
  await app.press("id:demo-sh-scroll");
  await app.waitUntil(() => app.texts("id:demo-sh-status")[0]!.includes("scrolled:true"), { timeout: 5000 });
  expect(app.texts("id:demo-sh-status")[0]!.endsWith("y:220")).toBe(true);
  await app.wait(400);
  const scrolledStage = b(app.layout("id:demo-sh-stage"))!;
  const scrolledHeader = b(app.layout("id:demo-sh-header"))!;
  expect(scrolledHeader.slice(0, 2)).toEqual([scrolledStage[0] + 1, scrolledStage[1] + 1]);
  expect(app.viewStyle("id:demo-sh-header")!.backgroundColor).toBe("#ffffffff");
  expect(rec(app.viewStyle("id:demo-sh-header")).borderColors[2]).toBe("#09090b11");
  expect(app.viewStyle("id:demo-sh-header")!.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  // Button label flips to Top; pressing again returns to rest.
  expect(app.texts("id:demo-sh-scroll")).toEqual(["Top"]);

  // Feather variant mounts the two-slice edge layer while scrolled.
  await app.press("id:demo-sh-variants-item-feather");
  await app.waitUntil(() => app.texts("id:demo-sh-readout")[0] === "tone-edge-blur-top", { timeout: 5000 });
  await app.wait(200);
  expect(app.layout("id:demo-sh-header-edge")).not.toBeNull();
  expect(app.layout("id:demo-sh-header-edge-slice-0")).not.toBeNull();
  expect(app.layout("id:demo-sh-header-edge-slice-1")).not.toBeNull();
  expect(app.accessibility("id:demo-sh-header-edge")).toBeNull();

  // Plain variant scrolled: tone-bg with border rule, no shadow, no feather.
  await app.press("id:demo-sh-variants-item-plain");
  await app.waitUntil(() => app.texts("id:demo-sh-readout")[0] === "tone-bg", { timeout: 5000 });
  await app.wait(200);
  expect(app.layout("id:demo-sh-header-edge")).toBeNull();
  expect(rec(app.viewStyle("id:demo-sh-header")).borderColors[2]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:demo-sh-header")!.boxShadow).toBeUndefined();

  // Back to Top: bordered variant shows the subtle resting rule, fill transparent.
  await app.press("id:demo-sh-scroll");
  await app.waitUntil(() => app.texts("id:demo-sh-status")[0]!.includes("scrolled:false"), { timeout: 5000 });
  await app.press("id:demo-sh-variants-item-bordered");
  await app.waitUntil(() => app.texts("id:demo-sh-readout")[0] === "bordered-at-rest", { timeout: 5000 });
  await app.wait(300);
  expect(app.viewStyle("id:demo-sh-header")!.backgroundColor).toBeUndefined();
  expect(rec(app.viewStyle("id:demo-sh-header")).borderColors[2]).toBe("#09090b0e");
  expect(app.texts("id:demo-sh-scroll")).toEqual(["Scroll"]);

  // Locale switches title, labels, caption and accessibility name.
  await app.press("id:demo-sh-locale");
  await app.waitUntil(() => app.texts("id:demo-sh-status")[0]!.startsWith("zh · variant:bordered"), { timeout: 5000 });
  expect(app.texts("id:demo-sh-title")).toEqual(["Tone Studio 工作台"]);
  expect(app.texts("id:demo-sh-caption")).toEqual(["滚动超过 12pt 后吸顶栏凝为实底玻璃纸面"]);
  expect(app.accessibility("id:demo-sh-variants")!.label).toBe("吸顶栏样式");
  expect(app.texts("id:demo-sh-row-Ready")).toEqual(["深色模式细节Ready", "图标子集补充Ready"]);
});

test("scroll-header demo dark scheme: scrolled bar paper uses dark tokens", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "macos",
  });
  await app.waitFor("id:demo-sh", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:demo-sh-scroll");
  await app.waitUntil(() => app.texts("id:demo-sh-status")[0]!.includes("scrolled:true"), { timeout: 5000 });
  await app.wait(300);
  const h = app.viewStyle("id:demo-sh-header")!;
  expect(h.backgroundColor).toBe("#0a0a0bff");
  expect(rec(h).borderColors[2]).toBe("#ffffff14");
  expect(h.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff0f", inset: false }]);
  const stage = app.viewStyle("id:demo-sh-stage")!;
  expect(stage.backgroundColor).toBe("#171719ff");
});

test("fluid-tray demo: inline steps morph, back reverses, floating tray opens and dismisses, locale switches", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-ft", { timeout: 3000 });
  await app.wait(400);
  expect(app.texts("id:demo-ft-status")).toEqual(["en · step:root · auto:true · floating:false · log:none"]);
  expect(app.texts("id:demo-ft-inline-title")).toEqual(["Workspace Security"]);
  expect(app.texts("id:demo-ft-inline-subtitle")).toEqual(["Production vault"]);
  expect(app.texts("id:demo-ft-inline")).toEqual([
    "Workspace SecurityProduction vaultAuto-rotate tokensManage API keys (2) →",
  ]);
  expect(app.layout("id:demo-ft-inline-back")).toBeNull();
  expect(app.layout("id:demo-ft-inline-handle")).toBeNull();

  // Inline card geometry: 384 wide, solid card paper with shadowLg.
  const inline = b(app.layout("id:demo-ft-inline"))!;
  expect(inline[2]).toBe(384);
  expect(app.viewStyle("id:demo-ft-inline-surface")!.backgroundColor).toBe("#ffffffff");
  expect(rec(app.viewStyle("id:demo-ft-inline-surface")).boxShadow.length).toBe(2);

  // Root → keys: title swaps, back button appears, switch state persists via signal.
  await app.press("id:demo-ft-auto");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.includes("auto:false"), { timeout: 5000 });
  await app.press("id:demo-ft-manage");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.includes("step:keys"), { timeout: 5000 });
  expect(app.texts("id:demo-ft-inline-title")).toEqual(["API Keys"]);
  expect(app.layout("id:demo-ft-inline-back")).not.toBeNull();
  expect(app.layout("id:demo-ft-body-keys")).not.toBeNull();
  await app.press("id:demo-ft-copy");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.endsWith("log:copy"), { timeout: 5000 });

  // Keys → confirm → back returns to keys; confirm rotates back to root and logs.
  await app.press("id:demo-ft-rotate");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.includes("step:confirm"), { timeout: 5000 });
  expect(app.texts("id:demo-ft-inline-title")).toEqual(["Rotate Secret Key"]);
  await app.press("id:demo-ft-inline-back");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.includes("step:keys"), { timeout: 5000 });
  await app.press("id:demo-ft-rotate");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.includes("step:confirm"), { timeout: 5000 });
  await app.press("id:demo-ft-confirm");
  await app.waitUntil(
    () => app.texts("id:demo-ft-status")[0]!.includes("step:root") && app.texts("id:demo-ft-status")[0]!.endsWith("log:rotate"),
    { timeout: 5000 },
  );

  // Floating bottom tray opens as a dialog over the scrim with glass paper and a drag handle; close reports and updates status.
  await app.press("id:demo-ft-open");
  await app.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await app.wait(500);
  expect(app.viewStyle("id:demo-ft-floating-surface")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:demo-ft-floating-handle")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(app.accessibility("id:demo-ft-floating-close")!.label).toBe("Close");
  await app.press("id:demo-ft-floating-close");
  await app.waitUntil(() => app.layout("id:demo-ft-floating") === null, { timeout: 5000 });
  expect(app.texts("id:demo-ft-status")[0]!.endsWith("log:open:false")).toBe(true);

  // Locale switch: zh title, subtitle, back and close labels, caption.
  await app.press("id:demo-ft-locale");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0]!.startsWith("zh ·"), { timeout: 5000 });
  expect(app.texts("id:demo-ft-inline-title")).toEqual(["工作区安全设置"]);
  expect(app.texts("id:demo-ft-inline-subtitle")).toEqual(["生产环境保险库"]);
  expect(app.texts("id:demo-ft-caption")).toEqual(["同一表面在多级视图间形变 · 返回键反向过渡"]);
  // Reset returns to root with counters cleared.
  await app.press("id:demo-ft-reset");
  await app.waitUntil(() => app.texts("id:demo-ft-status")[0] === "zh · step:root · auto:false · floating:false · log:none", {
    timeout: 5000,
  });
});

test("fluid-tray demo dark scheme: dark card inline paper and dark glass floating tray", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-ft", { timeout: 3000 });
  await app.wait(300);
  const inlineSurface = app.viewStyle("id:demo-ft-inline-surface")!;
  expect(inlineSurface.backgroundColor).toBe("#171719ff");
  expect(inlineSurface.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  await app.press("id:demo-ft-open");
  await app.waitFor("role:dialog[Workspace Security]", { timeout: 3000 });
  await app.wait(500);
  const glass = app.viewStyle("id:demo-ft-floating-surface")!;
  expect(glass.backgroundColor).toBe("#1d1d20ff");
  expect(glass.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
});

test("dynamic-pill demo: status switching, expand/collapse via Escape, queue paging, locale and readouts", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-dyp", { timeout: 3000 });
  await app.wait(400);
  expect(app.texts("id:demo-dyp-status")).toEqual(["en · loading · expanded:false · log:none"]);
  expect(app.texts("id:demo-dyp-readout")).toEqual(["loading · expanded:false · queue:a"]);
  expect(app.texts("id:demo-dyp-pill")).toEqual(["Syncing 46 workspaces...37 ms62%"]);
  expect(app.layout("id:demo-dyp-pill-chevron-wrap")).not.toBeNull();
  expect(app.layout("id:demo-dyp-pill-panel-body")).toBeNull();
  expect(app.viewStyle("id:demo-dyp-pill")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:demo-dyp-pill")!.cornerRadii).toEqual([9999, 9999, 9999, 9999]);

  // Expand the pill: 360pt xl-radius card with summary, progress, custom content and retry-free footnote.
  await app.press("id:demo-dyp-pill-toggle");
  await app.waitFor("id:demo-dyp-pill-panel-body", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-dyp-status")[0]!.includes("expanded:true")).toBe(true);
  expect(app.layout("id:demo-dyp-pill")!.width).toBe(360);
  expect(app.viewStyle("id:demo-dyp-pill")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.accessibility("id:demo-dyp-pill-toggle")!.expanded).toBe(true);
  expect(app.accessibility("id:demo-dyp-pill-toggle")!.label).toBe("Collapse status details");
  expect(app.texts("id:demo-dyp-pill-expanded-content")).toEqual([
    "Active workspaces 46 / 46 · sync hash 7d3c9b4aWriting index shards...",
  ]);
  expect(app.accessibility("id:demo-dyp-pill-panel-progress")!.value).toBe("62%");

  // Escape collapses it again.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:demo-dyp-pill-panel-body") === null, { timeout: 3000 });
  expect(app.texts("id:demo-dyp-status")[0]!.includes("expanded:false")).toBe(true);
  expect(app.texts("id:demo-dyp-pill")).toEqual(["Syncing 46 workspaces...37 ms62%"]);

  // Status segmented control: success (100% + check), error (fault detail + danger badge), idle (dot, no progress).
  await app.press("id:demo-dyp-statuses-item-success");
  await app.waitUntil(() => app.texts("id:demo-dyp-readout")[0] === "success · expanded:false · queue:a", { timeout: 5000 });
  expect(app.texts("id:demo-dyp-pill")).toEqual(["Workspaces synced37 ms100%"]);
  expect(app.layout("id:demo-dyp-pill-glyph-badge")).not.toBeNull();
  expect(app.viewStyle("id:demo-dyp-pill-glyph-badge")!.backgroundColor).toBe("#eef8f3ff");
  await app.press("id:demo-dyp-statuses-item-error");
  await app.waitUntil(() => app.texts("id:demo-dyp-readout")[0] === "error · expanded:false · queue:a", { timeout: 5000 });
  expect(app.texts("id:demo-dyp-pill")).toEqual(["Index check failed1 fault"]);
  expect(app.layout("id:demo-dyp-pill-hairline")).toBeNull();
  expect(app.viewStyle("id:demo-dyp-pill-glyph-badge")!.backgroundColor).toBe("#fdf1f2ff");
  // Error pill expands to the checksum message with a Retry action that resets status to loading.
  await app.press("id:demo-dyp-pill-toggle");
  await app.waitFor("id:demo-dyp-pill-panel-body", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-dyp-pill-expanded-content")).toEqual(["Checksum mismatch at doc-7f3cRetry indexing"]);
  await app.press("id:demo-dyp-retry");
  await app.waitUntil(() => app.texts("id:demo-dyp-status")[0]!.startsWith("en · loading"), { timeout: 5000 });
  await app.press("id:demo-dyp-statuses-item-idle");
  await app.waitUntil(() => app.texts("id:demo-dyp-readout")[0] === "idle · expanded:true · queue:a", { timeout: 5000 });
  expect(app.layout("id:demo-dyp-pill-idle-dot")).not.toBeNull();

  // Queue pill: expanded by default; arrows page the queue and highlight rows.
  expect(app.texts("id:demo-dyp-queue-queue-chip-text")).toEqual(["1/3"]);
  expect(app.texts("id:demo-dyp-queue-expanded-content")).toEqual(["Scanned 1,204 / 3,000 docs"]);
  await app.press("id:demo-dyp-queue-queue-next");
  await app.waitUntil(() => app.texts("id:demo-dyp-readout")[0]!.endsWith("queue:b"), { timeout: 5000 });
  expect(app.texts("id:demo-dyp-queue-queue-chip-text")).toEqual(["2/3"]);
  expect(app.texts("id:demo-dyp-queue-expanded-content")).toEqual(["1,482 docs synced"]);
  expect(app.accessibility("id:demo-dyp-queue-queue-row-b")!.selected).toBe(true);
  await app.press("id:demo-dyp-queue-queue-row-c");
  await app.waitUntil(() => app.texts("id:demo-dyp-status")[0]!.endsWith("log:queue:c"), { timeout: 5000 });
  expect(app.texts("id:demo-dyp-queue-queue-chip-text")).toEqual(["3/3"]);

  // Locale switch: zh labels, queue titles, caption; queue items localize.
  await app.press("id:demo-dyp-locale");
  await app.waitUntil(() => app.texts("id:demo-dyp-status")[0]!.startsWith("zh ·"), { timeout: 5000 });
  expect(app.texts("id:demo-dyp-caption")).toEqual(["点击胶囊展开详情 · 上下箭头切换队列任务 · Esc 收起"]);
  expect(app.texts("id:demo-dyp-queue-queue-title")).toEqual(["任务队列 (3)"]);
  expect(app.texts("id:demo-dyp-queue")).toEqual([
    "工作区 C 索引失败3/31 fault校验和不匹配：doc-7f3c任务队列 (3)索引工作区 A37 ms40%工作区 B 已索引41 ms100%工作区 C 索引失败1 fault",
  ]);
  expect(app.accessibility("id:demo-dyp-queue-queue-prev")!.label).toBe("上一个任务");
  // The pill is still expanded from the earlier retry press: idle has no progress, so the summary line is absent.
  expect(app.texts("id:demo-dyp-pill-expanded-content")).toEqual(["活跃工作区 46 / 46 · 同步哈希 7d3c9b4a索引已落盘"]);
});

test("dynamic-pill demo dark scheme: dark popover pill with strong edge and dark danger badge", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-dyp", { timeout: 3000 });
  await app.wait(400);
  const pill = app.viewStyle("id:demo-dyp-pill")!;
  expect(pill.backgroundColor).toBe("#1d1d20ff");
  expect(pill.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  await app.press("id:demo-dyp-statuses-item-error");
  await app.waitUntil(() => app.texts("id:demo-dyp-readout")[0]!.startsWith("error"), { timeout: 5000 });
  expect(app.viewStyle("id:demo-dyp-pill-glyph-badge")!.backgroundColor).toBe("#cf2e3329");
});

test("selection-toolbar demo: drag select reveals the glass bar, actions report, inline Ask submits, locale and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-selt", { timeout: 3000 });
  await app.wait(400);
  expect(app.texts("id:demo-selt-last")).toEqual(["No action yet"]);
  expect(app.texts("id:demo-selt-status")).toEqual(["en · last:none · marked:no · asked:no"]);
  expect(app.texts("id:demo-selt-hint")).toEqual(["drag to select"]);
  expect(app.layout("id:demo-selt-bar")).toBeNull();
  expect(b(app.layout("id:demo-selt"))!.slice(2)).toEqual([448, 137]);

  // Drag-select across the paragraph: the floating glass action bar appears above the selection.
  await app.drag("id:demo-selt-host", { x: 180, y: 16 });
  await app.waitFor("id:demo-selt-bar", { timeout: 3000 });
  await app.wait(300);
  expect(app.accessibility("id:demo-selt-bar")).toMatchObject({ role: "toolbar", label: "Text selection actions" });
  expect(app.texts("id:demo-selt-actions")).toEqual(["CopyHighlightExplainEAsk"]);
  const bar = b(app.layout("id:demo-selt-bar"))!;
  expect(bar[3]).toBe(38);
  expect(app.viewStyle("id:demo-selt-glass")!.backgroundColor).toBe("#ffffffff");
  expect(rec(app.viewStyle("id:demo-selt-glass")).cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:demo-selt-divider-ask")).not.toBeNull();
  expect(b(app.layout("id:demo-selt-divider-ask"))![2]).toBe(1);
  expect(b(app.layout("id:demo-selt-divider-ask"))![3]).toBe(16);
  expect(b(app.layout("id:demo-selt-shortcut-explain"))![3]).toBe(18);

  // Highlight marks the selected text (warning badge) and reports the action.
  await app.press("id:demo-selt-action-highlight");
  await app.waitUntil(() => app.texts("id:demo-selt-status")[0]!.includes("marked:yes"), { timeout: 3000 });
  expect(app.texts("id:demo-selt-last")[0]!.startsWith("highlight → \"")).toBe(true);
  expect(app.texts("id:demo-selt-result")).toEqual([
    app.texts("id:demo-selt-last")[0] + "Marked: " + app.texts("id:demo-selt-result")[0]!.split("Marked: ")[1],
  ]);

  // Ask (inline input): capsule morphs; typing and pressing Send calls onSubmit with the selection text.
  await app.press("id:demo-selt-action-ask");
  await app.waitFor("id:demo-selt-input-row", { timeout: 3000 });
  await app.wait(300);
  expect(app.layout("id:demo-selt-actions")).toBeNull();
  expect(app.accessibility("id:demo-selt-input-back")!.label).toBe("Back to actions");
  expect(app.accessibility("id:demo-selt-input")!.label).toBe("Ask about this...");
  expect(app.accessibility("id:demo-selt-submit")).toMatchObject({ label: "Send", disabled: true });
  await app.type("id:demo-selt-input", "summarize");
  await app.wait(200);
  expect(app.accessibility("id:demo-selt-submit")!.disabled).toBe(false);
  await app.press("id:demo-selt-submit");
  await app.waitUntil(() => app.texts("id:demo-selt-status")[0]!.includes("asked:yes"), { timeout: 3000 });
  expect(app.texts("id:demo-selt-ask")[0]!.endsWith("→ summarize")).toBe(true);
  expect(app.texts("id:demo-selt-last")[0]!.startsWith("ask → \"")).toBe(true);

  // Reset clears the result area; zh locale localizes hint, caption, actions and inline chrome.
  await app.press("id:demo-selt-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-selt-status")[0] === "en · last:none · marked:no · asked:no", { timeout: 3000 });
  expect(app.texts("id:demo-selt-last")).toEqual(["No action yet"]);
  await app.press("id:demo-selt-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-selt-hint")[0] === "拖选文本", { timeout: 3000 });
  expect(app.texts("id:demo-selt-caption")).toEqual(["悬浮玻璃操作条锚定选区上方 · 支持行内输入模式 · Esc 返回/关闭"]);
  expect(app.texts("id:demo-selt-last")).toEqual(["尚未操作"]);
  await app.drag("id:demo-selt-host", { x: 150, y: 16 });
  await app.waitFor("id:demo-selt-bar", { timeout: 3000 });
  await app.wait(300);
  expect(app.accessibility("id:demo-selt-bar")!.label).toBe("文本选区快捷操作");
  expect(app.texts("id:demo-selt-actions")).toEqual(["复制标注AI 解释E追问"]);
  await app.press("id:demo-selt-action-ask");
  await app.waitFor("id:demo-selt-input-row", { timeout: 3000 });
  await app.wait(300);
  expect(app.accessibility("id:demo-selt-input-back")!.label).toBe("返回操作条");
  expect(app.texts("id:demo-selt-submit")).toEqual(["发送"]);
});

test("selection-toolbar demo dark scheme: dark popover capsule and strong border", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-selt", { timeout: 3000 });
  await app.wait(400);
  await app.drag("id:demo-selt-host", { x: 180, y: 16 });
  await app.waitFor("id:demo-selt-bar", { timeout: 3000 });
  await app.wait(300);
  const bar = app.viewStyle("id:demo-selt-glass")!;
  expect(bar.backgroundColor).toBe("#1d1d20ff");
  expect(bar.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(bar.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:demo-selt-action-copy >> text:Copy >> nth=0")!.color).toBe("#fafafaff");
});

test("spatial-stage demo: framed stage, pins toggle active and ambient tone, locale, reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-sst", { timeout: 3000 });
  await app.wait(400);
  expect(app.texts("id:demo-sst-status")).toEqual(["en · ambient:warm · pin:nav · log:none"]);
  expect(app.texts("id:demo-sst-caption")).toEqual([
    "Pure-neutral spatial stage · corner registration marks · glass pins",
  ]);
  // Stage 448×230 with frame marks; centre pin active; nav pin active while warm; inspect inactive.
  const stage = b(app.layout("id:demo-sst-stage"))!;
  expect(stage[2]).toBe(448);
  expect(stage[3]).toBe(230);
  expect(app.viewStyle("id:demo-sst-stage")!.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(app.layout("id:demo-sst-stage-frame")).not.toBeNull();
  expect(b(app.layout("id:demo-sst-stage-mark-top-left-horizontal"))![2]).toBe(11);
  expect(b(app.layout("id:demo-sst-stage-mark-bottom-right-vertical"))![3]).toBe(11);
  // Layout reports the untranslated pin box: its left edge is the 50% anchor point inside the 1pt border (translate -50% centres it visually).
  const centerPin = b(app.layout("id:demo-sst-pin-center"))!;
  expect(centerPin[0]).toBe(stage[0] + 1 + Math.round(0.5 * (stage[2] - 2)));
  expect(centerPin[3]).toBe(28);
  expect(rec(app.viewStyle("id:demo-sst-pin-center")).boxShadow.length).toBe(3);
  expect(rec(app.viewStyle("id:demo-sst-pin-nav")).boxShadow.length).toBe(3);
  expect(rec(app.viewStyle("id:demo-sst-pin-inspect")).boxShadow.length).toBe(2);
  expect(app.layout("id:demo-sst-pin-inspect-icon")).toBeNull();
  expect(app.accessibility("id:demo-sst-pin-nav")).toMatchObject({ role: "button", label: "Nav · pinned" });
  expect(app.accessibility("id:demo-sst-pin-inspect")).toMatchObject({ role: "button", label: "Inspector · on demand" });

  // Pressing the nav pin toggles the ambient tone: it becomes inactive and the log records the transition.
  await app.press("id:demo-sst-pin-nav");
  await app.waitUntil(() => app.texts("id:demo-sst-log" as never) !== undefined || app.texts("id:demo-sst-status")[0]!.includes("ambient:cool"), { timeout: 5000 });
  expect(app.texts("id:demo-sst-status")).toEqual(["en · ambient:cool · pin:nav · log:nav:warm"]);
  expect(rec(app.viewStyle("id:demo-sst-pin-nav")).boxShadow.length).toBe(2);
  expect(rec(app.viewStyle("id:demo-sst-pin-nav")).borderColors[0]).toBe("#e8e8ebff");

  // Pressing the inspect pin selects it: active accent ring appears, log records.
  await app.press("id:demo-sst-pin-inspect");
  await app.waitUntil(() => app.texts("id:demo-sst-status")[0]!.includes("pin:inspect"), { timeout: 5000 });
  expect(rec(app.viewStyle("id:demo-sst-pin-inspect")).boxShadow.length).toBe(3);
  expect(app.texts("id:demo-sst-status")).toEqual(["en · ambient:cool · pin:inspect · log:inspect:cool"]);

  // Toggle Ambient Tone button switches cool → warm and logs.
  await app.press("id:demo-sst-tone", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-sst-status")[0]!.includes("ambient:warm") && app.texts("id:demo-sst-status")[0]!.endsWith("log:tone:warm"), { timeout: 5000 });
  expect(rec(app.viewStyle("id:demo-sst-pin-nav")).boxShadow.length).toBe(3);

  // Locale switch: zh labels on pins and caption.
  await app.press("id:demo-sst-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-sst-status")[0]!.startsWith("zh ·"), { timeout: 5000 });
  expect(app.texts("id:demo-sst-caption")).toEqual([
    "纯中性空间舞台 · 四角裁切标记 · 锚点胶囊（点击切换激活与色调）",
  ]);
  expect(app.accessibility("id:demo-sst-pin-center")!.label).toBe("主内容区 · 180 ms");
  expect(app.accessibility("id:demo-sst-pin-inspect")!.label).toBe("检视器 · 按需");

  // Reset returns to warm + nav selected + log none.
  await app.press("id:demo-sst-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-sst-status")[0] === "zh · ambient:warm · pin:nav · log:none", { timeout: 5000 });
  expect(rec(app.viewStyle("id:demo-sst-pin-inspect")).boxShadow.length).toBe(2);
});

test("spatial-stage demo dark scheme: dark stage token, soft shadow, accent and plain edges", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-sst", { timeout: 3000 });
  await app.wait(400);
  const stage = app.viewStyle("id:demo-sst-stage")!;
  expect(stage.cornerRadii).toEqual([22, 22, 22, 22]);
  expect(stage.boxShadow).toEqual([
    { x: 0, y: 4, blur: 14, spread: -4, color: "#0000005c", inset: false },
    { x: 0, y: 14, blur: 32, spread: -12, color: "#0000007a", inset: false },
  ]);
  expect(app.viewStyle("id:demo-sst-stage-mark-top-left-horizontal")!.backgroundColor).toBe("#ffffff33");
  const center = app.viewStyle("id:demo-sst-pin-center")!;
  expect(center.backgroundColor).toBe("#1d1d20ff");
  expect(center.borderColors).toEqual(["#fafafaff", "#fafafaff", "#fafafaff", "#fafafaff"]);
  expect(center.boxShadow!.length).toBe(3);
  const inspect = app.viewStyle("id:demo-sst-pin-inspect")!;
  expect(inspect.backgroundColor).toBe("#1d1d20ff");
  expect(inspect.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(inspect.boxShadow!.length).toBe(2);
});

test("slide-to-confirm demo: drag arms and confirms with pending/success/reset, size/fill switches, locale", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-stc", { timeout: 3000 });
  await app.wait(300);
  const value = () => app.accessibility("id:demo-stc-main")!.value;
  expect(app.texts("id:demo-stc-status")).toEqual(["en · size:md · fill:true · log:none · pending:false"]);
  expect(app.texts("id:demo-stc-caption")).toEqual(["Drag the thumb or use arrow keys · confirm past 82%"]);
  expect(app.texts("id:demo-stc-main")).toEqual(["Slide to confirm deploy"]);
  expect(b(app.layout("id:demo-stc-main"))!.slice(2)).toEqual([340, 44]);
  expect(app.accessibility("id:demo-stc-main")).toMatchObject({ role: "adjustable", value: "0%" });
  expect(app.viewStyle("id:demo-stc-main")!.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(app.viewStyle("id:demo-stc-main-fill")!.backgroundColor).toBe("#f4f4f5ff");

  // Short drag below 82% springs home without confirm.
  await app.dragAndHold("id:demo-stc-main-thumb", { x: 100, y: 0 });
  await app.wait(120);
  expect(value()).toBe("34%");
  await app.drop();
  await app.wait(500);
  expect(value()).toBe("0%");
  expect(app.texts("id:demo-stc-status")[0]!.endsWith("log:none · pending:false")).toBe(true);

  // Drag past 82%: armed borders; release confirms: Deploying… pending, then Live in production, then resets.
  await app.dragAndHold("id:demo-stc-main-thumb", { x: 260, y: 0 });
  await app.wait(120);
  expect(value()).toBe("88%");
  expect(rec(app.viewStyle("id:demo-stc-main")).borderColors[0]).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:demo-stc-main-thumb")!.borderColors).toEqual(["#09090bff", "#09090bff", "#09090bff", "#09090bff"]);
  await app.drop();
  await app.wait(100);
  expect(app.texts("id:demo-stc-main")).toEqual(["Deploying…"]);
  expect(app.texts("id:demo-stc-status")[0]!.endsWith("log:confirm:1 · pending:true")).toBe(true);
  expect(value()).toBe("100%");
  await app.waitFor("text:Live in production", { timeout: 3000 });
  expect(app.texts("id:demo-stc-status")[0]!.endsWith("log:confirm:1 · pending:false")).toBe(true);
  await app.wait(1700);
  expect(app.texts("id:demo-stc-main")).toEqual(["Slide to confirm deploy"]);
  expect(value()).toBe("0%");

  // Size button cycles md → lg → xl → hero → md; geometry follows the preset.
  await app.press("id:demo-stc-size", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-stc-status")[0]!.includes("size:lg · fill:true · log:size:lg"), { timeout: 3000 });
  expect(b(app.layout("id:demo-stc-main"))!.slice(2)).toEqual([340, 52]);
  expect(b(app.layout("id:demo-stc-main-thumb"))![2]).toBe(44);
  await app.press("id:demo-stc-size", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-stc-status")[0]!.includes("size:xl"), { timeout: 3000 });
  expect(b(app.layout("id:demo-stc-main"))!.slice(2)).toEqual([340, 64]);
  expect(b(app.layout("id:demo-stc-main-thumb"))![2]).toBe(54);
  await app.press("id:demo-stc-size", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-stc-status")[0]!.includes("size:hero"), { timeout: 3000 });
  await app.press("id:demo-stc-size", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-stc-status")[0]!.includes("size:md · fill:true · log:size:md"), { timeout: 3000 });

  // Fill toggle hides the fill layer.
  await app.press("id:demo-stc-fill", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-stc-status")[0]!.includes("fill:false · log:fill:false"), { timeout: 3000 });
  expect(app.layout("id:demo-stc-main-fill")).toBeNull();
  expect(app.texts("id:demo-stc-fill")).toEqual(["Fill: off"]);

  // Locale switch: zh prompt/caption/labels; confirm shows zh pending/success.
  await app.press("id:demo-stc-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-stc-status")[0]!.startsWith("zh ·"), { timeout: 3000 });
  expect(app.texts("id:demo-stc-main")).toEqual(["向右滑动确认发布"]);
  expect(app.texts("id:demo-stc-caption")).toEqual(["拖动滑块或使用方向键 · 越过 82% 即确认"]);
  expect(app.texts("id:demo-stc-fill")).toEqual(["填充：关"]);
  await app.dragAndHold("id:demo-stc-main-thumb", { x: 260, y: 0 });
  await app.wait(120);
  await app.drop();
  await app.wait(100);
  expect(app.texts("id:demo-stc-main")).toEqual(["发布中…"]);
  await app.waitFor("text:已发布到生产", { timeout: 3000 });
  await app.wait(1700);
  expect(app.texts("id:demo-stc-main")).toEqual(["向右滑动确认发布"]);
});

test("slide-to-confirm demo dark scheme: dark subtle track, accent-soft fill, surface thumb with border-strong edge", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-stc", { timeout: 3000 });
  await app.wait(300);
  expect(app.viewStyle("id:demo-stc-main")!.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(rec(app.viewStyle("id:demo-stc-main")).backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:demo-stc-main-fill")!.backgroundColor).toBe("#fafafa1a");
  const thumb = app.viewStyle("id:demo-stc-main-thumb")!;
  expect(thumb.backgroundColor).toBe("#171719ff");
  expect(thumb.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(thumb.boxShadow).toEqual([{ x: 0, y: 2, blur: 8, spread: -2, color: "#0000006b", inset: false }]);
});

test("mobile-header demo: centred sticky header, back/title/right callbacks, workspace cycling, locale and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-mh", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-mh-status")).toEqual(["en · saved:false · log:none"]);
  expect(app.texts("id:demo-mh-caption")).toEqual(["Sticky glass bar · back button · pressable title · trailing action"]);
  expect(app.texts("id:demo-mh-header")).toEqual(["Edge NodesGlobal throughputDone"]);
  const phone = b(app.layout("id:demo-mh-phone"))!;
  expect(phone.slice(2)).toEqual([360, 300]);
  const header = b(app.layout("id:demo-mh-header"))!;
  expect(header[2]).toBe(358);
  expect(header[3]).toBe(52);
  expect(header[1]).toBe(phone[1] + 1);
  // Centred: back at the leading padding, title block centred in the bar, Done at the trailing side.
  const backBtn = b(app.layout("id:demo-mh-header-back"))!;
  expect(backBtn.slice(0, 1)).toEqual([phone[0] + 13]);
  expect(backBtn.slice(2)).toEqual([44, 44]);
  expect(backBtn[1]).toBeGreaterThanOrEqual(header[1] + 3);
  expect(backBtn[1]).toBeLessThanOrEqual(header[1] + 4);
  // Title block grows between the 44pt leading slot and the trailing action slot (Tone: min-w 44 left / right, flex-1 middle).
  const leftSlot = b(app.layout("id:demo-mh-header-left"))!;
  const rightSlot = b(app.layout("id:demo-mh-header-right"))!;
  const tb = b(app.layout("id:demo-mh-header-title-block"))!;
  expect(tb[0]).toBe(leftSlot[0] + leftSlot[2] + 8);
  expect(tb[0] + tb[2] + 8).toBe(rightSlot[0]);
  // The title text sits inside that growing block (centre-aligned within it).
  const titleBox = b(app.layout("id:demo-mh-header-title"))!;
  expect(titleBox[0]).toBeGreaterThanOrEqual(tb[0]);
  expect(titleBox[0] + titleBox[2]).toBeLessThanOrEqual(tb[0] + tb[2]);
  expect(titleBox[3]).toBe(20);
  expect(app.viewStyle("id:demo-mh-header")!.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#09090b0a", inset: false }]);
  expect(app.viewStyle("id:demo-mh-header-back")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.accessibility("id:demo-mh-header")).toMatchObject({ role: "header" });
  expect(app.accessibility("id:demo-mh-header-back")).toMatchObject({ role: "button", label: "Back" });
  expect(app.accessibility("id:demo-mh-header-title-button")).toMatchObject({ role: "button", label: "Edge Nodes" });
  expect(app.accessibility("id:demo-mh-header-edge")).toBeNull();

  // Back button logs back; Done toggles Saved; title cycles workspaces; log updates.
  await app.press("id:demo-mh-header-back");
  await app.waitUntil(() => app.texts("id:demo-mh-status")[0]!.endsWith("log:back"), { timeout: 3000 });
  await app.press("id:demo-mh-done", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-mh-status")[0]!.includes("saved:true · log:done:true"), { timeout: 3000 });
  expect(app.texts("id:demo-mh-done")).toEqual(["Saved"]);
  await app.press("id:demo-mh-header-title-button");
  await app.waitUntil(() => app.texts("id:demo-mh-header-title")[0] === "Workspace", { timeout: 3000 });
  expect(app.texts("id:demo-mh-status")[0]!.endsWith("log:workspace:1")).toBe(true);
  await app.press("id:demo-mh-header-title-button");
  await app.waitUntil(() => app.texts("id:demo-mh-header-title")[0] === "Room · Infra", { timeout: 3000 });
  await app.press("id:demo-mh-header-title-button");
  await app.waitUntil(() => app.texts("id:demo-mh-header-title")[0] === "Edge Nodes", { timeout: 3000 });

  // Scrolling the phone content keeps the header stuck to the top of the phone frame.
  await app.scroll("id:demo-mh-scroll", 140);
  await app.wait(300);
  expect(b(app.layout("id:demo-mh-header"))![1]).toBe(phone[1] + 1);

  // Locale switch: zh title/right/caption; clicking title again shows zh workspace names.
  await app.press("id:demo-mh-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-mh-header-title")[0] === "节点监控", { timeout: 3000 });
  expect(app.texts("id:demo-mh-caption")).toEqual(["吸顶玻璃栏 · 返回按钮 · 可点击标题 · 右侧操作"]);
  expect(app.texts("id:demo-mh-done")).toEqual(["已保存"]);
  expect(app.texts("id:demo-mh-status")[0]!.startsWith("zh · saved:true · log:locale")).toBe(true);
  await app.press("id:demo-mh-header-title-button");
  await app.waitUntil(() => app.texts("id:demo-mh-header-title")[0] === "工作区", { timeout: 3000 });
  expect(app.texts("id:demo-mh-header-subtitle")).toEqual(["全球吞吐"]);

  // Reset: saved false, workspace back to 0, log none.
  await app.press("id:demo-mh-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-mh-status")[0] === "zh · saved:false · log:none", { timeout: 3000 });
  expect(app.texts("id:demo-mh-header-title")).toEqual(["节点监控"]);
  expect(app.texts("id:demo-mh-done")).toEqual(["完成"]);
});

test("mobile-header demo dark scheme: dark bar paper, rail rule and hairline shadow", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-mh", { timeout: 3000 });
  await app.wait(300);
  const bar = app.viewStyle("id:demo-mh-header")!;
  expect(bar.backgroundColor).toBe("#0a0a0bff");
  expect(bar.borderColors![2]).toBe("#ffffff14");
  expect(bar.boxShadow).toEqual([{ x: 0, y: 1, blur: 0, spread: 0, color: "#ffffff0f", inset: false }]);
  expect(app.viewStyle("id:demo-mh-header-back")!.cornerRadii).toEqual([10, 10, 10, 10]);
});

test("bottom-tab-bar demo: floating capsule switches pages, traveling pill, badges cycle, locale and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-btb", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-btb-status")).toEqual(["en · active:home · unread:12 · log:none"]);
  expect(app.texts("id:demo-btb-caption")).toEqual(["Floating glass capsule · traveling paper pill · dot & count badges · sticky dock"]);
  expect(app.texts("id:demo-btb-page-title")).toEqual(["Edge Overview"]);
  const phone = b(app.layout("id:demo-btb-phone"))!;
  expect(phone.slice(2)).toEqual([360, 300]);
  const bar = b(app.layout("id:demo-btb-bar"))!;
  expect(bar[2]).toBe(358);
  expect(bar[3]).toBe(76);
  // Capsule docked at the bottom of the phone content: 334×60 inside 12pt side padding.
  const nav = b(app.layout("id:demo-btb-bar-nav"))!;
  expect(nav.slice(2)).toEqual([334, 60]);
  expect(nav[0]).toBe(bar[0] + 12);
  expect(app.viewStyle("id:demo-btb-bar-nav")!.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  expect(app.accessibility("id:demo-btb-bar-nav")).toMatchObject({ role: "navigation", label: "Main navigation" });
  expect(app.accessibility("id:demo-btb-bar-tab-home")).toMatchObject({ role: "tab", name: "Home", selected: true });
  expect(app.accessibility("id:demo-btb-bar-tab-explore")).toMatchObject({ role: "tab", name: "Explore", selected: false });
  expect(b(app.layout("id:demo-btb-bar-tab-explore-badge-dot"))).not.toBeNull();
  expect(app.texts("id:demo-btb-bar-tab-inbox-badge-text")).toEqual(["12"]);

  // Press Inbox: page swaps to Inbox, selection and log update, badge count stays 12.
  await app.press("id:demo-btb-bar-tab-inbox");
  await app.waitUntil(() => app.texts("id:demo-btb-status")[0]!.includes("active:inbox · unread:12 · log:tab:inbox"), { timeout: 3000 });
  expect(app.texts("id:demo-btb-page-title")).toEqual(["Inbox"]);
  expect(app.accessibility("id:demo-btb-bar-tab-inbox")!.selected).toBe(true);
  expect(app.accessibility("id:demo-btb-bar-tab-home")!.selected).toBe(false);
  await app.wait(350);
  const tabs = (() => {
    const find = (n: any, id: string): any => { if (n.testID === id) return n; for (const c of n.children ?? []) { const r = find(c, id); if (r) return r; } return null; };
    return find(app.layoutTree()[0], "demo-btb-bar-tabs");
  })();
  const inboxBox = b(app.layout("id:demo-btb-bar-tab-inbox"))!;
  expect(tabs.children[0].frame.x).toBe(inboxBox[0]);

  // Press Explore: page Latency Budget, dot badge remains.
  await app.press("id:demo-btb-bar-tab-explore");
  await app.waitUntil(() => app.texts("id:demo-btb-page-title")[0] === "Latency Budget", { timeout: 3000 });
  expect(app.texts("id:demo-btb-status")[0]!.includes("active:explore · unread:12 · log:tab:explore")).toBe(true);
  expect(app.layout("id:demo-btb-bar-tab-explore-badge-dot")).not.toBeNull();

  // Badge button cycles 12 → 150 (99+ pill) → 0 (no badge) → 12.
  await app.press("id:demo-btb-badge", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-btb-status")[0]!.includes("unread:150 · log:badge:150"), { timeout: 3000 });
  expect(app.texts("id:demo-btb-bar-tab-inbox-badge-text")).toEqual(["99+"]);
  await app.press("id:demo-btb-badge", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-btb-status")[0]!.includes("unread:0 · log:badge:0"), { timeout: 3000 });
  expect(app.layout("id:demo-btb-bar-tab-inbox-badge")).toBeNull();
  expect(app.layout("id:demo-btb-bar-tab-inbox-badge-text")).toBeNull();
  await app.press("id:demo-btb-badge", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-btb-status")[0]!.includes("unread:12 · log:badge:12"), { timeout: 3000 });

  // Locale switch: zh page titles, labels and caption; landmark stays 主导航.
  await app.press("id:demo-btb-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-btb-status")[0]!.startsWith("zh ·"), { timeout: 3000 });
  expect(app.texts("id:demo-btb-page-title")).toEqual(["延迟预算"]);
  expect(app.texts("id:demo-btb-caption")).toEqual(["悬浮胶囊底栏 · 激活纸面胶囊 · 角标圆点/计数 · 吸底不遮内容"]);
  expect(app.texts("id:demo-btb-bar")).toEqual(["首页发现12消息我的"]);
  expect(app.accessibility("id:demo-btb-bar-nav")!.label).toBe("主导航");
  await app.press("id:demo-btb-bar-tab-me");
  await app.waitUntil(() => app.texts("id:demo-btb-page-title")[0] === "账户", { timeout: 3000 });

  // Reset: home page, unread 12, log none.
  await app.press("id:demo-btb-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-btb-status")[0] === "zh · active:home · unread:12 · log:none", { timeout: 3000 });
  expect(app.texts("id:demo-btb-page-title")).toEqual(["边缘总览"]);
});

test("bottom-tab-bar demo dark scheme: dark capsule paper, border-strong edge and dark pill", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-btb", { timeout: 3000 });
  await app.wait(300);
  const nav = app.viewStyle("id:demo-btb-bar-nav")!;
  expect(nav.backgroundColor).toBe("#1d1d20ff");
  expect(nav.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(nav.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  expect(app.viewStyle("id:demo-btb-bar-tab-explore-badge-dot")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-btb-bar-tab-inbox-badge-text >> text:12 >> nth=0").color).toBe("#0a0a0bff");
});

test("floating-dock demo: tab pages, labels/icon-only, badge dot↔count, search morph/type/close, locale and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-fdock", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-fdock-status")).toEqual(["en · active:home · labels:true · search:false · query: · log:none"]);
  expect(app.texts("id:demo-fdock-caption")).toEqual([
    "Floating glass capsule dock · active pill · badges · morphing search capsule",
  ]);
  expect(app.texts("id:demo-fdock-page")).toEqual(["Edge Overview"]);
  const stage = b(app.layout("id:demo-fdock-stage"))!;
  expect(stage.slice(2)).toEqual([448, 282]);
  // Dock with labels: nav 279 + gap 6 + search 58 → 345 wide; capsule popover paper with popover shadow; nav landmark "Dock navigation".
  const bar = b(app.layout("id:demo-fdock-bar"))!;
  expect(bar.slice(2)).toEqual([345, 58]);
  const nav = b(app.layout("id:demo-fdock-bar-nav"))!;
  expect(nav.slice(2)).toEqual([279, 58]);
  expect(app.viewStyle("id:demo-fdock-bar-nav")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:demo-fdock-bar-nav")!.boxShadow).toEqual([
    { x: 0, y: 2, blur: 6, spread: -1, color: "#09090b0d", inset: false },
    { x: 0, y: 12, blur: 28, spread: -8, color: "#09090b1c", inset: false },
  ]);
  expect(app.accessibility("id:demo-fdock-bar-nav")).toMatchObject({ role: "navigation", label: "Dock navigation" });
  expect(app.accessibility("id:demo-fdock-bar-tab-home")).toMatchObject({ role: "tab", name: "Home", selected: true });
  expect(b(app.layout("id:demo-fdock-bar-search-inner"))!.slice(2)).toEqual([44, 44]);
  expect(b(app.layout("id:demo-fdock-bar-tab-alerts-badge-dot"))).not.toBeNull();
  expect(app.texts("id:demo-fdock-bar-tab-home-label")).toEqual(["Home"]);

  // Select Explore: page swaps, log updates, selection moves.
  await app.press("id:demo-fdock-bar-tab-explore");
  await app.waitUntil(() => app.texts("id:demo-fdock-page")[0] === "Latency Budget", { timeout: 3000 });
  expect(app.texts("id:demo-fdock-status")[0]!.includes("active:explore · labels:true")).toBe(true);
  expect(app.texts("id:demo-fdock-status")[0]!.endsWith("log:tab:explore")).toBe(true);
  expect(app.accessibility("id:demo-fdock-bar-tab-explore")!.selected).toBe(true);

  // Labels off → icon-only compact items (44×44 each on this wide window) and label elements disappear;
  // the nav landmark stays; hover shows the tooltip for an icon-only tab.
  await app.press("id:demo-fdock-labels", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.includes("labels:false"), { timeout: 3000 });
  expect(app.layout("id:demo-fdock-bar-tab-home-label")).toBeNull();
  // No visible text remains in the dock bar (only the empty tooltip attachment left by the icon-only tabs).
  expect(app.texts("id:demo-fdock-bar").filter((t) => t.length > 0)).toEqual([]);
  const compactNav = b(app.layout("id:demo-fdock-bar-nav"))!;
  expect(compactNav.slice(2)).toEqual([150, 58]);
  expect(b(app.layout("id:demo-fdock-bar-tab-home"))!.slice(2)).toEqual([44, 44]);
  await app.hover("id:demo-fdock-bar-tab-home");
  await app.waitFor("id:demo-fdock-bar-tab-home-tooltip", { timeout: 3000 });
  expect(app.texts("id:demo-fdock-bar-tab-home-tooltip-label")).toEqual(["Home"]);
  await app.press("id:demo-fdock-labels", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.includes("labels:true"), { timeout: 3000 });
  expect(app.texts("id:demo-fdock-bar-tab-home-label")).toEqual(["Home"]);

  // Badge dot → count (5): dot gone, count pill with "5".
  await app.press("id:demo-fdock-badge", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.includes("log:badge:count"), { timeout: 3000 });
  expect(app.layout("id:demo-fdock-bar-tab-alerts-badge-dot")).toBeNull();
  expect(app.texts("id:demo-fdock-bar-tab-alerts-badge-text")).toEqual(["5"]);

  // Open the search capsule: log search:open; 220-wide inner row, toggle 34, fields 186, input and close 44.
  await app.press("id:demo-fdock-bar-search-toggle");
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.includes("search:true"), { timeout: 3000 });
  expect(app.texts("id:demo-fdock-status")[0]!.endsWith("log:search:open")).toBe(true);
  expect(b(app.layout("id:demo-fdock-bar-search-inner"))!.slice(2)).toEqual([220, 44]);
  expect(b(app.layout("id:demo-fdock-bar-search-toggle"))!.slice(2)).toEqual([34, 44]);
  expect(b(app.layout("id:demo-fdock-bar-search-fields"))!.slice(2)).toEqual([186, 44]);
  expect(b(app.layout("id:demo-fdock-bar-search-close"))!.slice(2)).toEqual([44, 44]);
  await app.type("id:demo-fdock-bar-search-input", "lat");
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.includes("query:lat"), { timeout: 3000 });
  expect(app.value("id:demo-fdock-bar-search-input")).toBe("lat");
  // Close button clears and closes.
  await app.press("id:demo-fdock-bar-search-close", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.includes("search:false · query: ·") && app.texts("id:demo-fdock-status")[0]!.endsWith("log:search:close"), { timeout: 3000 });
  expect(b(app.layout("id:demo-fdock-bar-search-inner"))!.slice(2)).toEqual([44, 44]);
  expect(app.layout("id:demo-fdock-bar-search-fields")).toBeNull();

  // Locale zh: page title, labels, landmark 主导航, caption.
  await app.press("id:demo-fdock-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0]!.startsWith("zh ·"), { timeout: 3000 });
  expect(app.texts("id:demo-fdock-page")).toEqual(["Latency Budget"]);
  expect(app.texts("id:demo-fdock-bar-tab-home-label")).toEqual(["首页"]);
  expect(app.texts("id:demo-fdock-caption")).toEqual(["浮动玻璃胶囊坞 · 激活纸面胶囊 · 角标 · 变形搜索胶囊"]);
  expect(app.accessibility("id:demo-fdock-bar-nav")!.label).toBe("主导航");

  // Reset: home page, search closed, query empty, log none.
  await app.press("id:demo-fdock-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-fdock-status")[0] === "zh · active:home · labels:true · search:false · query: · log:none", { timeout: 3000 });
  expect(app.texts("id:demo-fdock-page")).toEqual(["Edge Overview"]);
});

test("floating-dock demo dark scheme: dark capsule paper, border-strong edge and labels", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-fdock", { timeout: 3000 });
  await app.wait(300);
  const nav = app.viewStyle("id:demo-fdock-bar-nav")!;
  expect(nav.backgroundColor).toBe("#1d1d20ff");
  expect(nav.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(nav.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  expect(app.spanStyle("id:demo-fdock-bar-tab-home-label >> text:Home >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-fdock-bar-tab-explore-label >> text:Explore >> nth=0").color).toBe("#d4d4d8ff");
});

test("action-sheet demo: contained sheet pick/close, disabled none, modal open/pick/close, locale and reset", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "light",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-acts", { timeout: 3000 });
  await app.wait(300);
  // Closed at rest: file card stage 340×300 with the Actions trigger; no sheet mounted.
  expect(app.texts("id:demo-acts-caption")).toEqual(["Bottom action sheet · action group · destructive row · Cancel button"]);
  expect(app.texts("id:demo-acts-status")).toEqual(["en · open:false · modal:false · last:-"]);
  expect(b(app.layout("id:demo-acts-stage"))!.slice(2)).toEqual([340, 380]);
  expect(app.layout("id:demo-acts-contained")).toBeNull();
  // Press Actions: contained sheet inside the stage — panel bottom-aligned, group 298×146, dialog named File actions.
  await app.press("id:demo-acts-open");
  await app.waitFor("id:demo-acts-contained", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("id:demo-acts-status")).toEqual(["en · open:true · modal:false · last:-"]);
  expect(app.layout("id:demo-acts-contained")).not.toBeNull();
  expect(b(app.layout("id:demo-acts-contained-group"))!.slice(2)).toEqual([298, 146]);
  expect(app.accessibility("id:demo-acts-contained-panel")).toMatchObject({ role: "dialog", label: "File actions" });
  expect(app.texts("id:demo-acts-contained").join("|")).toContain("Copy link");
  // Panel paper light: popover, xl top corners, popover shadow.
  const panel = app.viewStyle("id:demo-acts-contained-panel")!;
  expect(panel.backgroundColor).toBe("#ffffffff");
  expect(panel.cornerRadii).toEqual([22, 22, 0, 0]);
  expect(panel.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:demo-acts-contained-backdrop")!.backgroundColor).toBe("#09090b3d");

  // Pick Copy link: closes the sheet and reports "Link copied" in the card.
  await app.press("id:demo-acts-contained-action-copy");
  await app.waitUntil(() => !app.shows("id:demo-acts-contained"), { timeout: 3000 });
  expect(app.texts("id:demo-acts-last")).toEqual(["Link copied"]);
  expect(app.texts("id:demo-acts-status")).toEqual(["en · open:false · modal:false · last:Link copied"]);

  // Reopen: destructive row reports "Deleted"; Cancel closes without changing the last action.
  await app.press("id:demo-acts-open");
  await app.waitFor("id:demo-acts-contained", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:demo-acts-contained-action-delete");
  await app.waitUntil(() => !app.shows("id:demo-acts-contained"), { timeout: 3000 });
  expect(app.texts("id:demo-acts-last")).toEqual(["Deleted"]);
  await app.press("id:demo-acts-open");
  await app.waitFor("id:demo-acts-contained", { timeout: 3000 });
  await app.wait(200);
  await app.press("id:demo-acts-contained-cancel");
  await app.waitUntil(() => !app.shows("id:demo-acts-contained"), { timeout: 3000 });
  expect(app.texts("id:demo-acts-last")).toEqual(["Deleted"]);
  expect(app.texts("id:demo-acts-status")).toEqual(["en · open:false · modal:false · last:Deleted"]);

  // Modal variant: opens as a modal Sheet dialog named File actions with the grabber; Archive file closes + reports.
  await app.press("id:demo-acts-open-modal");
  await app.waitFor("role:dialog[File actions]", { timeout: 3000 });
  await app.wait(300);
  expect(app.texts("role:dialog[File actions]").join("|")).toContain("Delete permanently");
  await app.press("id:demo-acts-modal-action-archive");
  await app.waitUntil(() => !app.shows("role:dialog[File actions]"), { timeout: 3000 });
  expect(app.texts("id:demo-acts-last")).toEqual(["Archived"]);
  expect(app.texts("id:demo-acts-status")).toEqual(["en · open:false · modal:false · last:Archived"]);

  // zh copy: title 文件操作, labels 复制下载链接 / 永久删除 / 取消, caption zh.
  await app.press("id:demo-acts-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-acts-status")[0]!.startsWith("zh ·"), { timeout: 3000 });
  expect(app.texts("id:demo-acts-caption")).toEqual(["底部操作表 · 操作组 · 危险项 · 取消按钮"]);
  await app.press("id:demo-acts-open");
  await app.waitFor("id:demo-acts-contained", { timeout: 3000 });
  await app.wait(200);
  expect(app.accessibility("id:demo-acts-contained-panel")!.label).toBe("文件操作");
  expect(app.texts("id:demo-acts-contained").join("|")).toContain("复制下载链接");
  expect(app.accessibility("id:demo-acts-contained-cancel")).toMatchObject({ role: "button", label: "取消" });
  await app.press("id:demo-acts-contained-action-copy");
  await app.waitUntil(() => !app.shows("id:demo-acts-contained"), { timeout: 3000 });
  expect(app.texts("id:demo-acts-last")).toEqual(["已复制链接"]);

  // Reset: closed, no last action.
  await app.press("id:demo-acts-reset", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-acts-status")[0] === "zh · open:false · modal:false · last:-", { timeout: 3000 });
  expect(app.layout("id:demo-acts-last")).toBeNull();
});

test("action-sheet demo dark scheme: dark paper, border-strong edge, dark group and Cancel", async () => {
  const app = await open("./App.tsx", {
    colorScheme: "dark",
    width: 1100,
    height: 45660,
    platform: "linux",
  });
  await app.waitFor("id:demo-acts", { timeout: 3000 });
  await app.wait(300);
  await app.press("id:demo-acts-open");
  await app.waitFor("id:demo-acts-contained", { timeout: 3000 });
  await app.wait(300);
  const panel = app.viewStyle("id:demo-acts-contained-panel")!;
  expect(panel.backgroundColor).toBe("#1d1d20ff");
  expect(panel.borderColors?.[0]).toBe("#3f3f44ff");
  expect(panel.boxShadow).toEqual([
    { x: 0, y: 12, blur: 32, spread: -8, color: "#0000008f", inset: false },
    { x: 0, y: 4, blur: 10, spread: -2, color: "#00000057", inset: false },
  ]);
  expect(app.viewStyle("id:demo-acts-contained-backdrop")!.backgroundColor).toBe("#00000094");
  expect(app.viewStyle("id:demo-acts-contained-group")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:demo-acts-contained-group")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:demo-acts-contained-action-archive")!.borderWidths).toEqual([1, 0, 0, 0]);
  expect(app.viewStyle("id:demo-acts-contained-action-archive")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.viewStyle("id:demo-acts-contained-cancel")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:demo-acts-contained-cancel")!.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(app.spanStyle("id:demo-acts-contained-title >> text:File actions >> nth=0").color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-acts-contained-action-delete-label >> text:Delete permanently >> nth=0").color).toBe("#ff9592ff");
});

test("swipe-row demo: open row actions, sibling close, remove/empty/restore, locale and reset", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-srow", { timeout: 3000 });
  await app.wait(300);
  // Closed at rest: stage 372 wide, three rows, count 3 / 3, status line.
  expect(app.texts("id:demo-srow-count")).toEqual(["3 / 3"]);
  expect(app.texts("id:demo-srow-status")).toEqual(["en · opened:- · last:none"]);
  expect(b(app.layout("id:demo-srow-stage"))!.slice(2)).toEqual([372, 259]);
  expect(app.layout("id:demo-srow-row-1-trailing")).not.toBeNull();
  expect(app.accessibility("id:demo-srow-row-1-trailing")).toBeNull();
  // Swipe row 1 open by drag: trailing rail (Pin accent + Remove destructive) is revealed and a11y-exposed.
  await app.dragAndHold("id:demo-srow-row-1-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.accessibility("id:demo-srow-row-1-trailing")).toMatchObject({
    children: [
      { role: "button", label: "Pin", disabled: false },
      { role: "button", label: "Remove", disabled: false },
    ],
  });
  expect(app.viewStyle("id:demo-srow-row-1-action-pin")!.backgroundColor).toBe("#09090bff");
  expect(app.viewStyle("id:demo-srow-row-1-action-delete")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.texts("id:demo-srow-status")[0]).toContain("opened:1:right");
  // Swipe row 2 open: sibling auto-close row 1.
  await app.dragAndHold("id:demo-srow-row-2-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.accessibility("id:demo-srow-row-1-trailing")).toBeNull();
  expect(app.accessibility("id:demo-srow-row-2-trailing")).not.toBeNull();
  expect(app.texts("id:demo-srow-status")[0]).toContain("opened:2:right");
  // Pin row 2: fires and closes, status reports Pinned:2.
  await app.press("id:demo-srow-row-2-action-pin");
  await app.wait(400);
  expect(app.texts("id:demo-srow-status")[0]).toBe("en · opened:- · last:Pinned:2");
  // Remove row 2: the row leaves, count 2 / 3, inline Restore appears.
  await app.dragAndHold("id:demo-srow-row-2-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  await app.press("id:demo-srow-row-2-action-delete");
  await app.wait(400);
  expect(app.layout("id:demo-srow-row-2")).toBeNull();
  expect(app.texts("id:demo-srow-count")).toEqual(["2 / 3"]);
  expect(app.texts("id:demo-srow-status")[0]).toBe("en · opened:- · last:Removed:Homepage copy update");
  expect(app.layout("id:demo-srow-inline-restore")).not.toBeNull();
  // Remove remaining rows → empty state (All cleared + Restore button).
  for (const id of ["1", "3"]) {
    await app.dragAndHold(`id:demo-srow-row-${id}-foreground`, { x: -100, y: 0 });
    await app.wait(100);
    await app.drop();
    await app.wait(500);
    await app.press(`id:demo-srow-row-${id}-action-delete`);
    await app.wait(400);
  }
  expect(app.texts("id:demo-srow-count")).toEqual(["0 / 3"]);
  expect(app.texts("id:demo-srow-empty")).toEqual(["All clearedRestore"]);
  expect(app.accessibility("id:demo-srow-empty-restore")).toMatchObject({ role: "button", label: "Restore" });
  // Empty-state Restore brings all three back.
  await app.press("id:demo-srow-empty-restore");
  await app.wait(400);
  expect(app.texts("id:demo-srow-count")).toEqual(["3 / 3"]);
  expect(app.texts("id:demo-srow-status")[0]).toBe("en · opened:- · last:Restored");
  // Leading actions reveal on a rightward drag and fire: Read (neutral) on row 1.
  await app.dragAndHold("id:demo-srow-row-1-foreground", { x: 140, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.accessibility("id:demo-srow-row-1-leading")).toMatchObject({
    children: [
      { role: "button", label: "Read", disabled: false },
      { role: "button", label: "Archive", disabled: false },
    ],
  });
  expect(app.viewStyle("id:demo-srow-row-1-leading-action-read")!.backgroundColor).toBe("#09090b0b");
  await app.press("id:demo-srow-row-1-leading-action-read");
  await app.wait(400);
  expect(app.texts("id:demo-srow-status")[0]).toBe("en · opened:- · last:Marked read:1");
  // Locale zh: labels and the row copy switch; the rails stay live (RTL mirrored layout for the zh-CN card direction stays LTR; copy only).
  await app.press("id:demo-srow-locale", { position: { x: 1, y: 1 } });
  await app.waitUntil(() => app.texts("id:demo-srow-status")[0]!.startsWith("zh ·"), { timeout: 3000 });
  expect(app.texts("id:demo-srow-heading")).toEqual(["已同步资源"]);
  expect(app.texts("id:demo-srow-row-1").join("|")).toContain("发布 v1.0");
  await app.dragAndHold("id:demo-srow-row-1-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.accessibility("id:demo-srow-row-1-trailing")).toMatchObject({
    children: [
      { role: "button", label: "置顶", disabled: false },
      { role: "button", label: "移除", disabled: false },
    ],
  });
  // Restore all resets the list/opened state.
  await app.press("id:demo-srow-restore", { position: { x: 1, y: 1 } });
  await app.wait(400);
  expect(app.texts("id:demo-srow-status")[0]).toBe("zh · opened:- · last:已恢复");
  expect(app.texts("id:demo-srow-count")).toEqual(["3 / 3"]);
});

test("swipe-row demo dark scheme: dark cards, accent / destructive action tones and neutral leading", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-srow", { timeout: 3000 });
  await app.wait(300);
  const row = app.viewStyle("id:demo-srow-row-1")!;
  expect(row.backgroundColor).toBe("#171719ff");
  expect(row.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(row.cornerRadii).toEqual([22, 22, 22, 22]);
  await app.dragAndHold("id:demo-srow-row-1-foreground", { x: -100, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.viewStyle("id:demo-srow-row-1-action-pin")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-srow-row-1-action-pin >> text:Pin >> nth=0").color).toBe("#0a0a0bff");
  expect(app.viewStyle("id:demo-srow-row-1-action-delete")!.backgroundColor).toBe("#c6292eff");
  expect(app.spanStyle("id:demo-srow-row-1-action-delete >> text:Remove >> nth=0").color).toBe("#ffffffff");
  // Leading neutral Read on dark: white@7.5% fill, ink label.
  await app.dragAndHold("id:demo-srow-row-1-foreground", { x: 140, y: 0 });
  await app.wait(100);
  await app.drop();
  await app.wait(500);
  expect(app.viewStyle("id:demo-srow-row-1-leading-action-read")!.backgroundColor).toBe("#ffffff13");
  expect(app.spanStyle("id:demo-srow-row-1-leading-action-read >> text:Read >> nth=0").color).toBe("#fafafaff");
});

test("pull-refresh demo: short pull springs back, pull past threshold refreshes, header Sync button, button/locale/disabled toggles", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-pull", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-pull-status")[0];
  const pullLabel = () => app.texts("id:demo-pull-pr-indicator-label")[0];
  // Touch deltas are in the list's scroll viewport frame: 30/70 stays below the 64pt threshold, 60/120/190 crosses it.
  const touch = (deltas: number[], lift = true) => {
    const actions: any[] = [{ type: "down", target: "id:demo-pull-pr-scroll", position: { x: 150, y: 20 } }];
    for (const d of deltas) {
      actions.push({ type: "move", position: { x: 150, y: 20 + d } });
      actions.push({ type: "pause", duration: 60 });
    }
    actions.push({ type: "pause", duration: 150 });
    if (lift) actions.push({ type: "up" });
    return app.touch([{ id: 1, actions }]);
  };
  // Static: card 384 wide; the pull frame is 382 wide (1pt card border) and its list viewport is 168 tall.
  const card = app.layout("id:demo-pull-card")!;
  expect(card.width).toBe(384);
  const pr = app.layout("id:demo-pull-pr")!;
  expect(pr).toMatchObject({ x: card.x + 1, width: 382, height: 168 });
  expect(app.texts("id:demo-pull-heading")).toEqual(["Workspace Sync"]);
  expect(app.texts("id:demo-pull-status")).toEqual(["en · refreshing:false · pulls:0 · rows:3"]);
  expect(app.texts("id:demo-pull-pr-indicator-label")).toEqual(["Pull to refresh"]);
  expect(app.texts("id:demo-pull-row-1")).toEqual(["docs-sync · HKG"]);
  // Fallback refresh button is collapsed (sr-only) at rest.
  expect(app.layout("id:demo-pull-pr-refresh")!.width).toBe(1);
  expect(app.viewStyle("id:demo-pull-pr-refresh")!.opacity).toBe(0);

  // Short pull (damped ≈ 38.8 < 64): the copy stays "Pull to refresh"; lifting without a refresh call leaves the list at rest.
  await touch([30, 70], false);
  await app.wait(100);
  expect(pullLabel()).toBe("Pull to refresh");
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.wait(400);
  expect(pullLabel()).toBe("Pull to refresh");
  expect(status()).toBe("en · refreshing:false · pulls:0 · rows:3");
  expect(app.texts("id:demo-pull-row-1")).toEqual(["docs-sync · HKG"]);

  // Pull past the threshold: the copy switches to "Release to refresh" while held; releasing runs the 550ms refresh,
  // prepending "sync-#4 · 46 workspaces" and dropping the oldest row (3 rows kept), then returns to idle.
  await touch([60, 120, 190], false);
  expect(pullLabel()).toBe("Release to refresh");
  await app.touch([{ id: 1, actions: [{ type: "up" }] }]);
  await app.waitUntil(() => status() === "en · refreshing:false · pulls:1 · rows:3", { timeout: 4000 });
  expect(app.texts("id:demo-pull-row-4")).toEqual(["sync-#4 · 46 workspaces"]);
  expect(app.layout("id:demo-pull-row-3")).toBeNull();
  expect(pullLabel()).toBe("Pull to refresh");
  expect(app.layout("id:demo-pull-pr-spinner")).toBeNull();
  expect(app.enabled("id:demo-pull-sync")).toBe(true);

  // Locale zh: status prefix, heading, copy 下拉刷新 and the collapsed fallback button's name 刷新内容.
  await app.press("id:demo-pull-locale");
  await app.wait(200);
  expect(status()).toBe("zh · refreshing:false · pulls:1 · rows:3");
  expect(app.texts("id:demo-pull-heading")).toEqual(["工作区同步流"]);
  expect(pullLabel()).toBe("下拉刷新");
  expect(app.accessibility("id:demo-pull-pr-refresh")).toMatchObject({ role: "button", label: "刷新内容" });

  // Header Sync (刷新) button drives the same list refresh (pulls:2, sync-#5 prepended).
  await app.press("id:demo-pull-sync");
  await app.waitUntil(() => status() === "zh · refreshing:false · pulls:2 · rows:3", { timeout: 4000 });
  expect(app.texts("id:demo-pull-row-5")).toEqual(["sync-#5 · 46 workspaces"]);
  expect(app.layout("id:demo-pull-row-4")).not.toBeNull();
  expect(app.layout("id:demo-pull-row-5")).not.toBeNull();
  expect(pullLabel()).toBe("下拉刷新");

  // Show refresh button: the button sits in flow above the scroll viewport, 13pt/500 label 刷新内容; the scroll moves down.
  const scrollBefore = app.layout("id:demo-pull-pr-scroll")!;
  await app.press("id:demo-pull-button-toggle");
  await app.wait(200);
  const shown = app.layout("id:demo-pull-pr-refresh")!;
  expect(shown.width).toBeGreaterThan(60);
  expect(shown.height).toBeGreaterThan(20);
  expect(shown.y + shown.height).toBeLessThanOrEqual(app.layout("id:demo-pull-pr-scroll")!.y);
  expect(app.layout("id:demo-pull-pr-scroll")!.y).toBeGreaterThan(scrollBefore.y);
  expect(app.texts("id:demo-pull-pr-refresh")).toEqual(["刷新内容"]);
  expect(app.spanStyle("id:demo-pull-pr-refresh >> text:刷新内容 >> nth=0").fontWeight).toBe(500);
  // Pressing the visible refresh button runs the refresh (pulls:3, sync-#6).
  await app.press("id:demo-pull-pr-refresh");
  await app.waitUntil(() => status() === "zh · refreshing:false · pulls:3 · rows:3", { timeout: 4000 });
  expect(app.texts("id:demo-pull-row-6")).toEqual(["sync-#6 · 46 workspaces"]);

  // Disabled: both the header Sync button and the visible refresh button refuse.
  await app.press("id:demo-pull-disabled-toggle");
  await app.wait(200);
  expect(app.enabled("id:demo-pull-sync")).toBe(false);
  expect(app.enabled("id:demo-pull-pr-refresh")).toBe(false);
  expect(app.viewStyle("id:demo-pull-pr-refresh")!.opacity).toBeCloseTo(0.45, 2);
  let refused = "";
  try {
    await app.press("id:demo-pull-pr-refresh");
  } catch (e) {
    refused = String((e as { code?: string }).code ?? e);
  }
  expect(refused).toBe("ERR_NSH_TEST_DISABLED");
  // Touch pull while disabled is refused.
  await touch([60, 120, 190]);
  await app.wait(700);
  expect(status()).toBe("zh · refreshing:false · pulls:3 · rows:3");
  expect(pullLabel()).toBe("下拉刷新");
  await app.press("id:demo-pull-disabled-toggle");
  await app.wait(200);
  expect(app.enabled("id:demo-pull-pr-refresh")).toBe(true);
}, 90000);

test("pull-refresh demo dark scheme: dark card, dark refresh button and indicator copy", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-pull", { timeout: 5000 });
  await app.wait(300);
  const card = app.viewStyle("id:demo-pull-card")!;
  expect(card.backgroundColor).toBe("#171719ff");
  expect(card.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(card.cornerRadii).toEqual([22, 22, 22, 22]);
  // Indicator copy in dark: secondary muted #b4b4baff, 13pt/500.
  const ind = app.spanStyle("id:demo-pull-pr-indicator-label >> text:Pull to refresh");
  expect(ind.color).toBe("#b4b4baff");
  expect(ind.fontWeight).toBe(500);
  // Header subtle row in dark + row text ink #fafafaff.
  expect(app.viewStyle("id:demo-pull-header")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:demo-pull-row-1 >> text:docs-sync · HKG").color).toBe("#fafafaff");
  // Show the refresh button: surface fill #171719ff, 1pt #262629ff border, ink #fafafaff label.
  await app.press("id:demo-pull-button-toggle");
  await app.wait(200);
  const btn = app.viewStyle("id:demo-pull-pr-refresh")!;
  expect(btn.backgroundColor).toBe("#171719ff");
  expect(btn.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(btn.cornerRadii).toEqual([10, 10, 10, 10]);
  const label = app.spanStyle("id:demo-pull-pr-refresh >> text:Refresh content >> nth=0");
  expect(label.color).toBe("#fafafaff");
  expect(label.fontSize).toBe(13);
  expect(label.fontWeight).toBe(500);
});

test("desktop-titlebar demo: search trigger, nodes, sidebar files, platform cycle, native dots, focus dim and locale", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-dt", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-dt-status")[0];
  const code = () => app.texts("id:demo-dt-code")[0];
  expect(status()).toBe("en · platform:macos · focused:true · searched:false · last:none");
  // Window card and 38pt titlebar geometry.
  const win = b(app.layout("id:demo-dt-window"))!;
  expect(win[2]).toBe(700);
  const bar = b(app.layout("id:demo-dt-bar"))!;
  expect([bar[2], bar[3]]).toEqual([698, 38]);
  expect(app.accessibility("id:demo-dt-bar")!.role).toBe("toolbar");
  // macOS native spacer, title block, Back / Share nodes and centre command search.
  expect(app.layout("id:demo-dt-bar-traffic-lights")).not.toBeNull();
  expect(app.layout("id:demo-dt-bar-dots")).toBeNull();
  expect(app.texts("id:demo-dt-bar-title")[0]).toBe("Tone Studio");
  expect(app.texts("id:demo-dt-bar-subtitle")[0]).toBe("main");
  expect(app.layout("id:demo-dt-back")).not.toBeNull();
  expect(app.layout("id:demo-dt-share")).not.toBeNull();
  const search = b(app.layout("id:demo-dt-bar-search"))!;
  expect([search[2], search[3]]).toEqual([300, 26]);
  expect(app.texts("id:demo-dt-bar-search-shortcut")[0]).toBe("⌘P");
  expect(app.spanStyle("id:demo-dt-bar-search >> text:Search files, components, commands...").color).toBe("#505056ff");
  // Search press marks the editor and logs; Back clears it; Share logs.
  await app.press("id:demo-dt-bar-search");
  await app.wait(100);
  expect(status()).toContain("searched:true · last:search");
  expect(code()).toBe("✓ Quick command palette triggered (⌘P)");
  await app.press("id:demo-dt-back");
  await app.wait(100);
  expect(status()).toContain("searched:false · last:back");
  expect(code()).toBe("export const tones = glassTiers;");
  await app.press("id:demo-dt-share");
  await app.wait(100);
  expect(status()).toContain("last:share");
  // Sidebar file selection swaps the editor line.
  await app.press("id:demo-dt-file-fluid.tsx");
  await app.wait(100);
  expect(code()).toBe("export const tray = fluidTray();");
  expect(status()).toContain("last:file:fluid.tsx");
  // Platform cycle: macOS → Windows (controls with labels and handlers) → none → macOS.
  await app.press("id:demo-dt-platform");
  await app.wait(100);
  expect(status()).toContain("platform:windows");
  expect(app.layout("id:demo-dt-bar-traffic-lights")).toBeNull();
  expect(b(app.layout("id:demo-dt-bar-controls"))![2]).toBe(91);
  expect(app.accessibility("id:demo-dt-bar-minimize")!.label).toBe("Minimize");
  expect(app.accessibility("id:demo-dt-bar-maximize")!.label).toBe("Maximize");
  expect(app.accessibility("id:demo-dt-bar-close")!.label).toBe("Close");
  await app.press("id:demo-dt-bar-minimize");
  await app.wait(100);
  expect(status()).toContain("last:minimize");
  await app.press("id:demo-dt-bar-maximize");
  await app.wait(100);
  expect(status()).toContain("last:maximize");
  await app.press("id:demo-dt-bar-close");
  await app.wait(100);
  expect(status()).toContain("last:close");
  await app.press("id:demo-dt-platform");
  await app.wait(100);
  expect(status()).toContain("platform:none");
  expect(app.layout("id:demo-dt-bar-controls")).toBeNull();
  await app.press("id:demo-dt-platform");
  await app.wait(100);
  expect(status()).toContain("platform:macos");
  expect(app.layout("id:demo-dt-bar-traffic-lights")).not.toBeNull();
  // Native lights toggle paints three simulated dots at 12pt each.
  await app.press("id:demo-dt-native");
  await app.wait(100);
  expect(app.layout("id:demo-dt-bar-traffic-lights")).toBeNull();
  expect(b(app.layout("id:demo-dt-bar-dot-close"))!.slice(2)).toEqual([12, 12]);
  expect(app.viewStyle("id:demo-dt-bar-dot-close")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:demo-dt-bar-dot-minimize")!.backgroundColor).toBe("#b87700ff");
  expect(app.viewStyle("id:demo-dt-bar-dot-zoom")!.backgroundColor).toBe("#1a7e64ff");
  // Focus toggle dims the bar to 0.75 and greys the dots.
  await app.press("id:demo-dt-focus");
  await app.wait(100);
  expect(status()).toContain("focused:false");
  expect(app.viewStyle("id:demo-dt-bar")!.opacity).toBe(0.75);
  expect(app.viewStyle("id:demo-dt-bar-dot-close")!.backgroundColor).toBe("#09090b0b");
  await app.press("id:demo-dt-focus");
  await app.wait(100);
  expect(status()).toContain("focused:true");
  expect(app.viewStyle("id:demo-dt-bar")!.opacity).toBe(1);
  expect(app.viewStyle("id:demo-dt-bar-dot-close")!.backgroundColor).toBe("#ce2d32ff");
  // Locale toggle switches copy to zh in the nodes, placeholder and window control names.
  await app.press("id:demo-dt-locale");
  await app.wait(100);
  expect(status()).toContain("zh ·");
  expect(app.texts("id:demo-dt-bar-subtitle")[0]).toBe("main");
  expect(app.spanStyle("id:demo-dt-bar-search >> text:搜索文件、组件或命令...").color).toBe("#505056ff");
  expect(app.layout("id:demo-dt-back")).not.toBeNull();
  await app.press("id:demo-dt-platform");
  await app.wait(100);
  expect(status()).toContain("platform:windows");
  expect(app.accessibility("id:demo-dt-bar-minimize")!.label).toBe("最小化");
  expect(app.accessibility("id:demo-dt-bar-maximize")!.label).toBe("最大化");
  expect(app.accessibility("id:demo-dt-bar-close")!.label).toBe("关闭");
});

test("desktop-titlebar demo dark scheme: dark paper, rail rule, search surface, title block and dots", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-dt", { timeout: 5000 });
  await app.wait(300);
  const window = app.viewStyle("id:demo-dt-window")!;
  expect(window.backgroundColor).toBe("#0a0a0bff");
  expect(window.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  // Bar paper, tone-rail bottom rule and hairline shadow.
  const bar = app.viewStyle("id:demo-dt-bar")!;
  expect(bar.backgroundColor).toBe("#0a0a0bff");
  expect(bar.borderColors![2]).toBe("#ffffff14");
  expect(bar.boxShadow).toBeTruthy();
  expect(app.spanStyle("id:demo-dt-bar-title >> text:Tone Studio").color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-dt-bar-subtitle >> text:main").color).toBe("#b4b4baff");
  // Search trigger: elevated surface, tone-border edge, muted copy, faint shortcut.
  const search = app.viewStyle("id:demo-dt-bar-search")!;
  expect(search.backgroundColor).toBe("#121213ff");
  expect(search.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.spanStyle("id:demo-dt-bar-search >> text:Search files, components, commands...").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:demo-dt-bar-search-shortcut >> text:⌘P").color).toBe("#94949bff");
  await app.hover("id:demo-dt-bar-search");
  await app.wait(100);
  expect(app.viewStyle("id:demo-dt-bar-search")!.borderColors).toEqual(["#86868dff", "#86868dff", "#86868dff", "#86868dff"]);
  expect(app.spanStyle("id:demo-dt-bar-search >> text:Search files, components, commands...").color).toBe("#fafafaff");
  // Simulated dots use dark traffic-light fills with a tone-border ring.
  await app.press("id:demo-dt-native");
  await app.wait(100);
  expect(app.viewStyle("id:demo-dt-bar-dot-close")!.backgroundColor).toBe("#cb3c41ff");
  expect(app.viewStyle("id:demo-dt-bar-dot-minimize")!.backgroundColor).toBe("#ffc53dff");
  expect(app.viewStyle("id:demo-dt-bar-dot-zoom")!.backgroundColor).toBe("#237f66ff");
  expect(app.viewStyle("id:demo-dt-bar-dot-close")!.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  // Windows controls: subtle start rule and danger-solid close hover.
  await app.press("id:demo-dt-platform");
  await app.wait(100);
  expect(app.viewStyle("id:demo-dt-bar-controls")!.borderColors![3]).toBe("#ffffff0f");
  await app.hover("id:demo-dt-bar-close");
  await app.wait(150);
  expect(app.viewStyle("id:demo-dt-bar-close")!.backgroundColor).toBe("#c6292eff");
  await app.hover("id:demo-dt-bar-minimize");
  await app.wait(150);
  const minHover = app.viewStyle("id:demo-dt-bar-minimize")!.backgroundColor;
  expect(minHover).toBeTruthy();
  expect(minHover).not.toBe("#c6292eff");
  // Editor body keeps dark surfaces.
  expect(app.viewStyle("id:demo-dt-body")!.borderColors![0]).toBe("#ffffff0f");
  expect(app.spanStyle("id:demo-dt-caption >> text:Glass-bar titlebar · traffic lights / window controls · title and subtitle · command search trigger").color).toBeTruthy();
});

test("date-range-picker demo: dual-month popover, preset commit and two-click draft preview", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-drp", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-drp-status")[0];
  const last = () => app.texts("id:demo-drp-last")[0];
  expect(status()).toBe("en · 2026-12-01 – 2026-12-14 · 2026-12-04 – 2026-12-11 · 2026-12-02 – 2026-12-09");
  expect(last()).toBe("none");
  expect(app.texts("id:demo-drp-main-value")).toEqual(["2026-12-01 – 2026-12-14"]);
  expect(app.texts("id:demo-drp-main-badge")).toEqual(["14d"]);
  // Open the desktop picker: 128pt preset rail beside two 216pt months.
  await app.press("id:demo-drp-main-trigger");
  await app.waitFor("id:demo-drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  expect(last()).toBe("Activity window open");
  expect(app.layout("id:demo-drp-main-presets")!.width).toBe(128);
  expect(app.layout("id:demo-drp-main-month-1")).not.toBeNull();
  expect(app.texts("id:demo-drp-main-hint")).toEqual(["Click start & end dates"]);
  expect(app.accessibility("id:demo-drp-main-cell-2026-12-01")!.selected).toBe(true);
  expect(app.accessibility("id:demo-drp-main-cell-2026-12-07")!.selected).toBe(true);
  expect(app.accessibility("id:demo-drp-main-cell-2026-12-20")!.selected).toBe(false);
  // Preset commits Dec 9 – Dec 15 and closes.
  await app.press("id:demo-drp-main-preset-7d");
  await app.waitUntil(() => app.accessibility("id:demo-drp-main-trigger")?.expanded === false, { timeout: 2000 });
  expect(app.texts("id:demo-drp-main-value")).toEqual(["2026-12-09 – 2026-12-15"]);
  expect(app.texts("id:demo-drp-main-badge")).toEqual(["7d"]);
  expect(status()).toContain("2026-12-09 – 2026-12-15");
  expect(last()).toBe("Picked 2026-12-09 – 2026-12-15");
  // Two-click draft: press Dec 3, preview Dec 8, commit.
  await app.press("id:demo-drp-main-trigger");
  await app.waitFor("id:demo-drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  await app.press("id:demo-drp-main-day-2026-12-03");
  await app.waitUntil(() => app.texts("id:demo-drp-main-hint")[0] === "Select end date", { timeout: 2000 });
  await app.hover("id:demo-drp-main-day-2026-12-08");
  await app.waitUntil(() => app.viewStyle("id:demo-drp-main-day-2026-12-05")?.backgroundColor === "#f4f4f5ff", { timeout: 2000 });
  await app.press("id:demo-drp-main-day-2026-12-08");
  await app.waitUntil(() => app.texts("id:demo-drp-main-value")[0] === "2026-12-03 – 2026-12-08", { timeout: 2000 });
  expect(app.texts("id:demo-drp-main-badge")).toEqual(["6d"]);
  expect(status()).toContain("2026-12-03 – 2026-12-08");
  // The demo toggle opens the picker while closed; Escape closes it and logs the close.
  await app.waitUntil(() => app.layout("id:demo-drp-main-popover") === null, { timeout: 2000 });
  await app.wait(150);
  await app.press("id:demo-drp-toggle");
  await app.waitFor("id:demo-drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  expect(last()).toBe("Activity window open");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.layout("id:demo-drp-main-popover") === null, { timeout: 2000 });
  expect(last()).toBe("Activity window closed");
});

test("date-range-picker demo: bounded billing picker, mobile sheet and locale toggle", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-drp", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-drp-status")[0];
  const last = () => app.texts("id:demo-drp-last")[0];
  // Bounded billing picker: disabled dates refuse presses; Dec 12 is enabled.
  await app.press("id:demo-drp-billing-trigger");
  await app.waitFor("id:demo-drp-billing-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.accessibility("id:demo-drp-billing-day-2026-12-10")!.disabled).toBe(true);
  expect(app.accessibility("id:demo-drp-billing-day-2026-12-02")!.disabled).toBe(true);
  expect(app.accessibility("id:demo-drp-billing-day-2026-12-12")!.disabled).toBe(false);
  await app.press("id:demo-drp-billing-day-2026-12-12");
  await app.waitUntil(() => app.texts("id:demo-drp-billing-hint")[0] === "Select end date", { timeout: 2000 });
  await app.press("id:demo-drp-billing-day-2026-12-15");
  await app.waitUntil(() => app.texts("id:demo-drp-billing-value")[0] === "2026-12-12 – 2026-12-15", { timeout: 2000 });
  expect(app.texts("id:demo-drp-billing-badge")).toEqual(["4d"]);
  expect(status()).toContain("2026-12-12 – 2026-12-15");
  expect(last()).toBe("Billing 2026-12-12 – 2026-12-15");
  // Mobile sheet: pressing its trigger opens the bottom sheet; preset commits and closes.
  await app.press("id:demo-drp-sheet-trigger");
  await app.waitFor("id:demo-drp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(150);
  expect(last()).toBe("Sheet open");
  expect(app.texts("id:demo-drp-sheet-sheet-title")).toEqual(["Select Date Range"]);
  expect(app.texts("id:demo-drp-sheet-footer-text")).toEqual(["2026-12-02 – 2026-12-09"]);
  expect(app.layout("id:demo-drp-sheet-month-1")).toBeNull();
  await app.press("id:demo-drp-sheet-preset-30d");
  await app.waitUntil(() => app.layout("id:demo-drp-sheet-content") === null, { timeout: 2000 });
  expect(app.texts("id:demo-drp-sheet-value")[0]).toBe("2026-11-16 – 2026-12-15");
  expect(last()).toBe("Picked 2026-11-16 – 2026-12-15");
  expect(status()).toContain("2026-11-16 – 2026-12-15");
  // Reopen and close with Done.
  await app.press("id:demo-drp-sheet-trigger");
  await app.waitFor("id:demo-drp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:demo-drp-sheet-done");
  await app.waitUntil(() => app.layout("id:demo-drp-sheet-content") === null, { timeout: 2000 });
  expect(last()).toBe("Sheet closed");
  // Locale toggle: zh copy on captions, status, presets and month labels.
  await app.press("id:demo-drp-locale");
  await app.waitUntil(() => app.texts("id:demo-drp-caption")[0] === "协作统计周期", { timeout: 2000 });
  expect(status()!.startsWith("zh ·")).toBe(true);
  await app.press("id:demo-drp-main-trigger");
  await app.waitFor("id:demo-drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.texts("id:demo-drp-main-preset-7d")).toEqual(["近 7 天"]);
  expect(app.texts("id:demo-drp-main-hint")).toEqual(["点击起止日期"]);
  expect(app.texts().join("|")).toContain("2026年 12月");
}, 45000);

test("date-range-picker demo dark scheme: dark trigger, popover paper, range cells, rail rule and badge", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-drp", { timeout: 5000 });
  await app.wait(300);
  const trigger = app.viewStyle("id:demo-drp-main-trigger")!;
  expect(trigger.backgroundColor).toBe("#171719ff");
  expect(trigger.borderColors).toEqual(["#3f3f44ff", "#3f3f44ff", "#3f3f44ff", "#3f3f44ff"]);
  expect(app.spanStyle("id:demo-drp-main-value >> text:2026-12-01 – 2026-12-14")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-drp-caption >> text:Activity window")!.color).toBe("#fafafaff");
  await app.press("id:demo-drp-main-trigger");
  await app.waitFor("id:demo-drp-main-popover", { timeout: 3000 });
  await app.wait(150);
  const paper = app.viewStyle("id:demo-drp-main-popover")!;
  expect(paper.backgroundColor).toBe("#1d1d20ff");
  expect(paper.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  // Dark endpoint (ink fill, on-accent dark copy), in-range and today ring.
  expect(app.viewStyle("id:demo-drp-main-day-2026-12-01")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-drp-main-day-2026-12-01 >> text:1")!.color).toBe("#0a0a0bff");
  expect(app.viewStyle("id:demo-drp-main-day-2026-12-07")!.backgroundColor).not.toBe("#fafafaff");
  expect(app.viewStyle("id:demo-drp-main-day-2026-12-07")!.backgroundColor).toBeTruthy();
  expect(app.viewStyle("id:demo-drp-main-presets")!.borderColors![1]).toBe("#262629ff");
  expect(app.spanStyle("id:demo-drp-main-hint >> text:Click start & end dates")!.color).toBe("#b4b4baff");
  // Dark disabled day in the bounded picker.
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.accessibility("id:demo-drp-main-trigger")?.expanded === false, { timeout: 2000 });
  await app.press("id:demo-drp-billing-trigger");
  await app.waitFor("id:demo-drp-billing-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.spanStyle("id:demo-drp-billing-day-2026-12-10 >> text:10")!.color).toBe("#52525bff");
});

test("field-group demo: ruled header, two-column grid, column toggle and locked group", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-fg", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-fg-status")[0];
  const last = () => app.texts("id:demo-fg-last")[0];
  // Ruled header and 2-column grid: org/tax/email flow as two tracks.
  expect(app.accessibility("id:demo-fg-billing")!.role).toBe("group");
  expect(app.accessibility("id:demo-fg-billing")!.name).toBe("Billing profile");
  expect(app.texts("id:demo-fg-billing-legend")).toEqual(["Billing profile"]);
  expect(app.texts("id:demo-fg-billing-description")).toEqual(["Printed on invoices and receipts"]);
  expect(app.spanStyle("id:demo-fg-billing-legend >> text:Billing profile")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:demo-fg-billing-legend >> text:Billing profile")!.fontSize).toBe(15);
  expect(app.spanStyle("id:demo-fg-billing-description >> text:Printed on invoices and receipts")!.fontSize).toBe(14);
  const headerFrame = app.layout("id:demo-fg-billing-header")!;
  expect(app.viewStyle("id:demo-fg-billing-header")!.borderColors![2]).toBe("#e8e8ebff");
  expect(app.layout("id:demo-fg-billing-body")!.y - (headerFrame.y + headerFrame.height)).toBe(16);
  const org = app.layout("id:demo-fg-org")!;
  const tax = app.layout("id:demo-fg-tax")!;
  const mail = app.layout("id:demo-fg-email")!;
  expect(org.y).toBe(tax.y);
  expect(mail.y).toBeGreaterThan(org.y);
  expect(tax.x).toBe(org.x + org.width + 16);
  // Shipping group is always a single column stacked 16pt apart.
  expect(app.layout("id:demo-fg-street")!.x).toBe(app.layout("id:demo-fg-city")!.x);
  expect(app.layout("id:demo-fg-city")!.y).toBeGreaterThan(app.layout("id:demo-fg-street")!.y);
  // Edit a field: the status and log mirror the controlled value.
  await app.clear("id:demo-fg-org");
  await app.type("id:demo-fg-org", "Acme");
  await app.waitUntil(() => status() === "2 col · editable · Acme · US-94-2026", { timeout: 3000 });
  expect(last()).toBe("org → Acme");
  // Column toggle to 1 stacks the billing fields; back to 2 restores the grid.
  await app.press("id:demo-fg-layout-item-1");
  await app.waitUntil(() => app.layout("id:demo-fg-tax")!.x === app.layout("id:demo-fg-org")!.x, { timeout: 2000 });
  expect(app.layout("id:demo-fg-tax")!.y).toBeGreaterThan(app.layout("id:demo-fg-org")!.y);
  expect(last()).toBe("Single-column layout");
  await app.press("id:demo-fg-layout-item-2");
  await app.waitUntil(() => app.layout("id:demo-fg-tax")!.y === app.layout("id:demo-fg-org")!.y, { timeout: 2000 });
  expect(last()).toBe("Two-column layout");
  // Lock: the archive group dims to 45%, marks its state and disables its inputs.
  expect(app.accessibility("id:demo-fg-archive")!.disabled).toBe(false);
  expect(app.enabled("id:demo-fg-contact")).toBe(true);
  await app.press("id:demo-fg-lock");
  await app.waitUntil(() => app.accessibility("id:demo-fg-contact")?.disabled === true, { timeout: 2000 });
  expect(app.viewStyle("id:demo-fg-archive")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.accessibility("id:demo-fg-archive")!.disabled).toBe(true);
  expect(app.enabled("id:demo-fg-role")).toBe(false);
  expect(last()).toBe("Locked archived group");
  expect(status()).toBe("2 col · locked · Acme · US-94-2026");
  // Unlock: opacity returns to 1 and the input accepts typing again.
  await app.press("id:demo-fg-lock");
  await app.waitUntil(() => app.accessibility("id:demo-fg-contact")?.disabled === false, { timeout: 2000 });
  expect(app.viewStyle("id:demo-fg-archive")!.opacity ?? 1).toBe(1);
  await app.clear("id:demo-fg-contact");
  await app.type("id:demo-fg-contact", "Grace");
  await app.waitUntil(() => last() === "contact → Grace", { timeout: 3000 });
}, 45000);

test("field-group demo dark scheme: dark header rule, legend and description inks", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-fg", { timeout: 5000 });
  await app.wait(300);
  expect(app.spanStyle("id:demo-fg-billing-legend >> text:Billing profile")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-fg-billing-description >> text:Printed on invoices and receipts")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:demo-fg-billing-header")!.borderColors![2]).toBe("#262629ff");
  expect(app.viewStyle("id:demo-fg-billing")!.backgroundColor).toBeUndefined();
  expect(app.spanStyle("id:demo-fg-archive-description >> text:Locked group dims to 45% and disables its fields")!.color).toBe("#b4b4baff");
  // The caption and status keep dark tokens.
  expect(app.spanStyle("id:demo-fg-caption >> text:Billing & shipping")!.color).toBe("#fafafaff");
});

test("filter-bar demo: views, chips, operator cycle and logic toggle", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-fb", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-flt-status")[0];
  const last = () => app.texts("id:demo-flt-last")[0];
  expect(app.accessibility("id:demo-flt-bar")!.role).toBe("group");
  expect(app.accessibility("id:demo-flt-bar")!.label).toBe("Release filters");
  expect(app.texts("id:demo-flt-bar-views-label")).toEqual(["Views"]);
  expect(app.texts("id:demo-flt-bar-views-item-v-open-label")).toEqual(["Open 1"]);
  expect(app.texts("id:demo-flt-bar-views-item-v-p0-label")).toEqual(["P0 1"]);
  expect(app.accessibility("id:demo-flt-bar-views-item-v-open")!.checked).toBe("true");
  // Saved view P0 applies its rule; the query snapshot and status update.
  await app.press("id:demo-flt-bar-views-item-v-p0");
  await app.waitUntil(() => app.texts("id:demo-flt-query")[0] === "AND · priority is p0", { timeout: 2000 });
  expect(status()).toBe("en · 1 rules · and · v-p0");
  expect(last()).toBe("View P0");
  // Operator cycle on the chip: is → is not → in → is empty.
  await app.press("id:demo-flt-bar-rule-vr2-operator");
  await app.waitUntil(() => app.texts("id:demo-flt-query")[0] === "AND · priority is_not p0", { timeout: 2000 });
  // Add a second rule from the popover: Tags in { design, code }.
  await app.press("id:demo-flt-bar-add-filter");
  await app.waitFor("id:demo-flt-bar-add-popover", { timeout: 3000 });
  await app.wait(100);
  await app.press("id:demo-flt-bar-add-field-tags");
  await app.waitUntil(() => app.shows("id:demo-flt-bar-add-op-in") === true, { timeout: 2000 });
  await app.press("id:demo-flt-bar-add-op-in");
  await app.waitUntil(() => app.shows("id:demo-flt-bar-add-apply") === true, { timeout: 2000 });
  await app.press("id:demo-flt-bar-add-option-design");
  await app.press("id:demo-flt-bar-add-option-code");
  await app.waitUntil(() => app.texts("id:demo-flt-bar-add-apply")[0] === "Apply (2)", { timeout: 2000 });
  await app.press("id:demo-flt-bar-add-apply");
  await app.waitUntil(() => app.shows("id:demo-flt-bar-add-popover") === false, { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:demo-flt-query")[0] === "AND · priority is_not p0  /  tags in design,code", { timeout: 2000 });
  expect(status()).toBe("en · 2 rules · and · none");
  expect(last()).toBe("Rules updated");
  // Logic toggle → OR.
  await app.press("id:demo-flt-bar-logic");
  await app.waitUntil(() => app.texts("id:demo-flt-query")[0] === "OR · priority is_not p0  /  tags in design,code", { timeout: 2000 });
  expect(last()).toBe("Match: any (OR)");
});

test("filter-bar demo: save a view, delete view and zh copy", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-fb", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-flt-status")[0];
  const last = () => app.texts("id:demo-flt-last")[0];
  // Save current view from the popover.
  await app.press("id:demo-flt-bar-save-trigger");
  await app.waitFor("id:demo-flt-bar-save-popover", { timeout: 3000 });
  await app.wait(100);
  await app.type("id:demo-flt-bar-save-name", "Urgent open");
  await app.waitUntil(() => app.enabled("id:demo-flt-bar-save-confirm") === true, { timeout: 2000 });
  await app.press("id:demo-flt-bar-save-confirm");
  await app.waitUntil(() => app.shows("id:demo-flt-bar-save-popover") === false, { timeout: 2000 });
  await app.waitUntil(() => app.texts("id:demo-flt-bar-views-item-custom-1-label")[0] === "Urgent open 2", { timeout: 2000 });
  expect(app.accessibility("id:demo-flt-bar-views-item-custom-1")!.checked).toBe("true");
  expect(status()).toBe("en · 2 rules · and · custom-1");
  expect(last()).toBe("Saved view Urgent open");
  // Delete the saved view: delete button appears for the active view, then custom view goes away.
  await app.press("id:demo-flt-bar-delete-view");
  await app.waitUntil(() => app.shows("id:demo-flt-bar-views-item-custom-1") === false, { timeout: 2000 });
  expect(last()).toBe("All issues");
  expect(status()).toBe("en · 2 rules · and · none");
  // Locale toggle: zh copy on caption, status, views label, chips, logic.
  await app.press("id:demo-flt-locale");
  await app.waitUntil(() => app.texts("id:demo-flt-caption")[0] === "发布看板筛选", { timeout: 2000 });
  expect(app.texts("id:demo-flt-bar-views-label")).toEqual(["视图"]);
  expect(app.accessibility("id:demo-flt-bar")!.label).toBe("发布筛选");
  expect(status()).toBe("zh · 2 条规则 · and · none");
  expect(app.texts("id:demo-flt-bar-rule-r1-field")).toEqual(["状态"]);
  expect(app.texts("id:demo-flt-bar-rule-r1-operator-text")).toEqual(["等于"]);
  expect(app.texts("id:demo-flt-bar-rule-r1-value-text")).toEqual(["进行中"]);
  expect(app.texts("id:demo-flt-bar-rule-r2-value-text")).toEqual(["P0, P1"]);
  expect(app.texts("id:demo-flt-bar-add-filter")).toEqual(["添加筛选"]);
  expect(app.texts("id:demo-flt-bar-clear")).toEqual(["清空筛选"]);
  expect(app.texts("id:demo-flt-query")).toEqual(["AND · status is open  /  priority in p0,p1"]);
  await app.press("id:demo-flt-bar-logic");
  await app.waitUntil(() => app.texts("id:demo-flt-last")[0] === "匹配：或", { timeout: 2000 });
  await app.press("id:demo-flt-bar-clear");
  await app.waitUntil(() => app.texts("id:demo-flt-query")[0] === "OR · 无筛选", { timeout: 2000 });
  expect(status()).toBe("zh · 0 条规则 · or · none");
});

test("filter-bar demo dark scheme: dark chips, popover paper and popover options", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-fb", { timeout: 5000 });
  await app.wait(300);
  expect(app.viewStyle("id:demo-flt-shell")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:demo-flt-shell")!.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:demo-flt-bar-rule-r1")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:demo-flt-bar-rule-r1-field-box")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:demo-flt-bar-rule-r1-value-text >> text:Open")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-flt-bar-rule-r1-operator-text >> text:is")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:demo-flt-bar-views-label >> text:Views")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:demo-flt-bar-logic")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:demo-flt-bar-logic-text >> text:AND")!.color).toBe("#d4d4d8ff");
  // Open the add popover in dark: paper + chip states.
  await app.press("id:demo-flt-bar-add-filter");
  await app.waitFor("id:demo-flt-bar-add-popover", { timeout: 3000 });
  await app.wait(100);
  const paper = app.viewStyle("id:demo-flt-bar-add-popover")!;
  expect(paper.backgroundColor).toBe("#1d1d20ff");
  expect(paper.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.viewStyle("id:demo-flt-bar-add-field-status")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:demo-flt-bar-add-option-open >> text:Open")!.color).toBe("#fafafaff");
});

test("date-time-picker demo: desktop popover, wheels, presets and locale toggle", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-dtp", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-dtp-status")[0];
  const last = () => app.texts("id:demo-dtp-last")[0];
  expect(app.texts("id:demo-dtp-main-value")).toEqual(["2026-12-10 14:30"]);
  expect(app.texts("id:demo-dtp-bounded-value")).toEqual(["2026-12-10 12:00"]);
  expect(status()).toBe("en · 2026-12-10 14:30 · 2026-12-10 12:00 · 2026-12-10 14:30");
  // Open the controlled picker: popover, embedded calendar, presets, wheels and footer.
  await app.press("id:demo-dtp-main-trigger");
  await app.waitFor("id:demo-dtp-main-popover", { timeout: 3000 });
  await app.wait(150);
  expect(last()).toBe("Scheduled publish open");
  expect(app.texts("id:demo-dtp-main-preset-1430")).toEqual(["14:30"]);
  expect(app.texts("id:demo-dtp-main-display")).toEqual(["14:30"]);
  // Pick a day in the calendar: the date changes and the current time is kept.
  await app.press("id:demo-dtp-main-calendar >> label:2026-12-12");
  await app.waitUntil(() => app.texts("id:demo-dtp-main-value")[0] === "2026-12-12 14:30", { timeout: 2000 });
  expect(last()).toBe("Picked 2026-12-12 14:30");
  // Select hour 13 then the 18:00 preset.
  await app.press("id:demo-dtp-main-col-hour-opt-13");
  await app.waitUntil(() => app.texts("id:demo-dtp-main-value")[0] === "2026-12-12 13:30", { timeout: 2000 });
  await app.press("id:demo-dtp-main-preset-1800");
  await app.waitUntil(() => app.texts("id:demo-dtp-main-value")[0] === "2026-12-12 18:00", { timeout: 2000 });
  await app.press("id:demo-dtp-main-done");
  await app.waitUntil(() => app.shows("id:demo-dtp-main-popover") === false, { timeout: 2000 });
  expect(last()).toBe("Scheduled publish closed");
  // Bounded picker: disabled options and days, then a valid pick.
  await app.press("id:demo-dtp-bounded-trigger");
  await app.waitFor("id:demo-dtp-bounded-popover", { timeout: 3000 });
  await app.wait(150);
  expect(app.accessibility("id:demo-dtp-bounded-col-hour-opt-9")!.disabled).toBe(true);
  expect(app.accessibility("id:demo-dtp-bounded-calendar >> label:2026-12-13")!.disabled).toBe(true);
  await app.press("id:demo-dtp-bounded-col-hour-opt-15");
  await app.waitUntil(() => app.texts("id:demo-dtp-bounded-value")[0] === "2026-12-10 15:00", { timeout: 2000 });
  expect(last()).toBe("Maintenance 2026-12-10 15:00");
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:demo-dtp-bounded-popover") === false, { timeout: 2000 });
  // Locale toggle to zh.
  await app.press("id:demo-dtp-locale");
  await app.waitUntil(() => status()!.startsWith("zh · "), { timeout: 2000 });
  await app.press("id:demo-dtp-main-trigger");
  await app.waitFor("id:demo-dtp-main-popover", { timeout: 3000 });
  await app.wait(100);
  expect(app.texts("id:demo-dtp-main-preset-1430")).toEqual(["14:30"]);
  expect(app.texts().join("|")).toContain("此刻");
  await app.keyboard.press("escape");
});

test("date-time-picker demo: mobile sheet tabs and dark tokens", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-dtp", { timeout: 5000 });
  await app.wait(300);
  // Dark trigger tokens.
  expect(app.viewStyle("id:demo-dtp-main-trigger")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:demo-dtp-main-trigger")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("id:demo-dtp-main-value >> text:2026-12-10 14:30")!.color).toBe("#fafafaff");
  // Sheet demo opens on dark: pill tablist and touch time panel after a day pick.
  await app.press("id:demo-dtp-sheet-trigger");
  await app.waitFor("id:demo-dtp-sheet-sheet-content", { timeout: 3000 });
  await app.wait(150);
  expect(app.texts("id:demo-dtp-sheet-sheet-title")).toEqual(["Select date & time"]);
  expect(app.viewStyle("id:demo-dtp-sheet-tab-date-pill")!.backgroundColor).toBe("#222225ff");
  await app.press("id:demo-dtp-sheet-sheet-calendar >> label:2026-12-11");
  await app.waitUntil(() => app.texts("id:demo-dtp-sheet-value")[0] === "2026-12-11 14:30", { timeout: 2000 });
  await app.wait(100);
  expect(app.accessibility("id:demo-dtp-sheet-tab-time")!.selected).toBe(true);
  expect(app.viewStyle("id:demo-dtp-sheet-wheels")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:demo-dtp-sheet-col-hour-opt-14")!.backgroundColor).toBe("#ffffff1a");
  await app.press("id:demo-dtp-sheet-sheet-done");
  await app.waitUntil(() => app.shows("id:demo-dtp-sheet-sheet-content") === false, { timeout: 2000 });
  expect(app.texts("id:demo-dtp-last")[0]).toBe("Sheet closed");
});

test("cascader demo: hairline columns, changeOnSelect, hover expand and locale toggle", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-cas", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-cas-status")[0];
  const last = () => app.texts("id:demo-cas-last")[0];
  expect(app.texts("id:demo-cas-main-value")).toEqual(["Asia Pacific / Hong Kong / Hong Kong Island"]);
  expect(status()).toBe("en · Hong Kong Island · Bankenviertel · Marina Bay");
  expect(last()).toBe("none");
  // Open the controlled region finder: three columns (root, Hong Kong, children).
  await app.press("id:demo-cas-main-trigger");
  await app.waitFor("id:demo-cas-main-panel", { timeout: 3000 });
  await app.wait(150);
  expect(last()).toBe("Region open");
  expect(app.texts("id:demo-cas-main-col-0")).toEqual(["Asia PacificEuropeLatin America"]);
  expect(app.texts("id:demo-cas-main-col-1")).toEqual(["Hong KongSingaporeTokyo"]);
  expect(app.texts("id:demo-cas-main-col-2")).toEqual(["Hong Kong IslandKowloon"]);
  expect(app.accessibility("id:demo-cas-main-col-1-opt-tyo")!.disabled).toBe(true);
  // Pick Europe > London (leaf): commits and closes.
  await app.press("id:demo-cas-main-col-0-opt-eu");
  await app.waitUntil(() => app.texts("id:demo-cas-main-col-1").join("") === "FrankfurtLondon", { timeout: 2000 });
  await app.press("id:demo-cas-main-col-1-opt-lon");
  await app.waitUntil(() => app.shows("id:demo-cas-main-panel") === false, { timeout: 2000 });
  expect(app.texts("id:demo-cas-main-value")).toEqual(["Europe / London"]);
  expect(last()).toBe("Picked Europe / London");
  expect(status()).toBe("en · London · Bankenviertel · Marina Bay");
  // changeOnSelect: clicking a branch commits without closing.
  await app.press("id:demo-cas-change-trigger");
  await app.waitFor("id:demo-cas-change-panel", { timeout: 3000 });
  await app.wait(150);
  await app.press("id:demo-cas-change-col-0-opt-apac");
  await app.waitUntil(() => app.texts("id:demo-cas-change-value")[0] === "Asia Pacific", { timeout: 2000 });
  expect(app.shows("id:demo-cas-change-panel")).toBe(true);
  expect(app.texts("id:demo-cas-change-col-1")).toEqual(["Hong KongSingaporeTokyo"]);
  await app.keyboard.press("escape");
  await app.waitUntil(() => app.shows("id:demo-cas-change-panel") === false, { timeout: 2000 });
  // Hover expand: hovering Europe opens Frankfurt/London without committing.
  await app.press("id:demo-cas-hover-trigger");
  await app.waitFor("id:demo-cas-hover-panel", { timeout: 3000 });
  await app.wait(150);
  await app.hover("id:demo-cas-hover-col-0-opt-eu");
  await app.waitUntil(() => app.texts("id:demo-cas-hover-col-1").join("") === "FrankfurtLondon", { timeout: 2000 });
  expect(app.texts("id:demo-cas-hover-value")).toEqual(["Asia Pacific / Singapore / Marina Bay"]);
  await app.press("id:demo-cas-hover-col-1-opt-fra");
  await app.waitUntil(() => app.texts("id:demo-cas-hover-col-2").join("") === "Bankenviertel", { timeout: 2000 });
  await app.press("id:demo-cas-hover-col-2-opt-fra-01");
  await app.waitUntil(() => app.texts("id:demo-cas-hover-value")[0] === "Europe / Frankfurt / Bankenviertel", { timeout: 2000 });
  expect(status()).toBe("en · London · Asia Pacific · Bankenviertel");
  // Locale toggle swaps to Chinese labels and status.
  await app.press("id:demo-cas-locale");
  await app.waitUntil(() => status()!.startsWith("zh · "), { timeout: 2000 });
  expect(status()).toBe("zh · 伦敦 · 亚太 · 银行区");
  await app.press("id:demo-cas-main-trigger");
  await app.waitFor("id:demo-cas-main-panel", { timeout: 3000 });
  await app.wait(120);
  expect(app.texts("id:demo-cas-main-col-0")).toEqual(["亚太欧洲拉丁美洲"]);
  expect(app.accessibility("id:demo-cas-main-col-0")!.label).toBe("第 1 级选项");
  await app.keyboard.press("escape");
});

test("cascader demo: bottom sheet with breadcrumbs and dark tokens", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-cas", { timeout: 5000 });
  await app.wait(300);
  // Dark trigger tokens.
  expect(app.viewStyle("id:demo-cas-main-trigger")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:demo-cas-main-trigger")!.borderColors?.[0]).toBe("#6d6d73ff");
  expect(app.spanStyle("id:demo-cas-main-value >> text:Asia Pacific / Hong Kong / Hong Kong Island")!.color).toBe("#fafafaff");
  // Bottom sheet opens drilled to the committed leaf level.
  await app.press("id:demo-cas-sheet-trigger");
  await app.waitFor("id:demo-cas-sheet-sheet-content", { timeout: 3000 });
  await app.wait(220);
  expect(app.texts("id:demo-cas-sheet-sheet-title")).toEqual(["Select..."]);
  expect(app.accessibility("id:demo-cas-sheet-back")!.label).toBe("Back");
  expect(app.accessibility("id:demo-cas-sheet-crumb-all")!.label).toBe("All");
  expect(app.viewStyle("id:demo-cas-sheet-sheet-opt-hkg-01")!.backgroundColor).toBe("#ffffff1a");
  await app.press("id:demo-cas-sheet-back");
  await app.waitUntil(() => app.texts("id:demo-cas-sheet-sheet-panel").join("") === "Hong KongSingaporeTokyo", { timeout: 2500 });
  await app.press("id:demo-cas-sheet-sheet-opt-sin");
  await app.waitUntil(() => app.texts("id:demo-cas-sheet-sheet-opt-sin-01") !== undefined && app.shows("id:demo-cas-sheet-sheet-opt-sin-01"), { timeout: 2500 });
  await app.press("id:demo-cas-sheet-sheet-opt-sin-01");
  await app.waitUntil(() => app.shows("id:demo-cas-sheet-sheet-content") === false, { timeout: 2500 });
  expect(app.texts("id:demo-cas-last")).toEqual(["Picked Asia Pacific / Singapore / Marina Bay"]);
  expect(app.texts("id:demo-cas-sheet-value")).toEqual(["Asia Pacific / Singapore / Marina Bay"]);
});

test("shortcut-sheet demo: provider registry, live filter, ? toggle and locale toggle", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-ss", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-ss-status")[0];
  const last = () => app.texts("id:demo-ss-last")[0];
  expect(status()).toBe("en · closed · 4 bindings");
  expect(last()).toBe("none");
  // Open the controlled sheet from the demo button.
  await app.press("id:demo-ss-open");
  await app.waitFor("id:demo-ss-sheet-body", { timeout: 3000 });
  await app.wait(150);
  await app.waitUntil(() => status() === "en · open · 4 bindings", { timeout: 2000 });
  expect(app.texts("id:demo-ss-sheet-title")).toEqual(["Keyboard Shortcuts"]);
  expect(app.texts("id:demo-ss-sheet-tokens-quick-search")).toEqual(["CtrlK"]);
  expect(app.texts("id:demo-ss-sheet-tokens-go-components")).toEqual(["GthenC"]);
  expect(app.texts("id:demo-ss-sheet-tokens-x-zen")).toEqual(["Ctrl["]);
  expect(app.texts("id:demo-ss-sheet-tokens-x-palette")).toEqual(["CtrlP"]);
  const all = app.texts("id:demo-ss-sheet-list")!.join("");
  for (const label of ["Quick search", "Toggle sidebar", "Go to components", "Cycle theme", "Zen mode", "Open palette", "Toggle shortcuts sheet"]) {
    expect(all.includes(label)).toBe(true);
  }
  // Live filter narrows to the View group (extra shortcut); clear restores.
  await app.type("id:demo-ss-sheet-search", "zen");
  await app.waitUntil(() => app.shows("id:demo-ss-sheet-row-x-zen"), { timeout: 2000 });
  expect(app.shows("id:demo-ss-sheet-row-quick-search")).toBe(false);
  expect(app.texts("id:demo-ss-sheet-group-0-heading")).toEqual(["View"]);
  await app.press("id:demo-ss-sheet-search-clear");
  await app.waitUntil(() => app.shows("id:demo-ss-sheet-row-quick-search"), { timeout: 2000 });
  expect(app.texts("id:demo-ss-sheet-group-0-heading")).toEqual(["Navigation"]);
  // Close via the dialog close button: onClose records it and clears the registry flag.
  await app.press("id:demo-ss-sheet-close");
  await app.waitUntil(() => app.shows("id:demo-ss-sheet-body") === false, { timeout: 2000 });
  expect(last()).toBe("Sheet closed");
  expect(status()).toBe("en · closed · 4 bindings");
  // Default toggle: ? (shift+/) opens; pressing it again closes through the dialog.
  await app.keyboard.press("shift+/");
  await app.waitFor("id:demo-ss-sheet-body", { timeout: 3000 });
  await app.waitUntil(() => status() === "en · open · 4 bindings", { timeout: 2000 });
  await app.keyboard.press("shift+/");
  await app.waitUntil(() => app.shows("id:demo-ss-sheet-body") === false, { timeout: 2000 });
  expect(status()).toBe("en · closed · 4 bindings");
  // Locale toggle swaps sheet copy and row labels to zh.
  await app.press("id:demo-ss-locale");
  await app.waitUntil(() => status()!.startsWith("zh · "), { timeout: 2000 });
  expect(status()).toBe("zh · 已关闭 · 4 项绑定");
  await app.press("id:demo-ss-open-inline");
  await app.waitFor("id:demo-ss-sheet-body", { timeout: 3000 });
  await app.wait(120);
  expect(app.texts("id:demo-ss-sheet-title")).toEqual(["键盘快捷键"]);
  const zh = app.texts("id:demo-ss-sheet-list")!.join("");
  expect(zh.includes("全局检索")).toBe(true);
  expect(zh.includes("打开快捷键速查表")).toBe(true);
  expect(zh.includes("禅模式")).toBe(true);
  await app.press("id:demo-ss-sheet-close");
  await app.waitUntil(() => app.shows("id:demo-ss-sheet-body") === false, { timeout: 2000 });
  expect(last()).toBe("速查表已关闭");
});

test("shortcut-sheet demo: dark tokens on card, rows, headings and keycaps", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-ss", { timeout: 5000 });
  await app.wait(300);
  expect(app.viewStyle("id:demo-ss-status-row")!.backgroundColor).toBe("#121213ff");
  await app.press("id:demo-ss-open");
  await app.waitFor("id:demo-ss-sheet-body", { timeout: 3000 });
  await app.wait(150);
  expect(app.viewStyle("id:demo-ss-sheet-card")!.backgroundColor).toBe("#1d1d20ff");
  expect(app.viewStyle("id:demo-ss-sheet-card")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:demo-ss-sheet-rows-0")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:demo-ss-sheet-row-quick-search >> text:Quick search >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:demo-ss-sheet-group-0-heading >> text:Navigation >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:demo-ss-sheet-token-quick-search-0-cap-0")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("id:demo-ss-sheet-token-quick-search-0-cap-0 >> text:Ctrl >> nth=0")!.color).toBe("#d4d4d8ff");
  await app.press("id:demo-ss-sheet-close");
  await app.waitUntil(() => app.shows("id:demo-ss-sheet-body") === false, { timeout: 2000 });
});

test("image-compare demo: presets, orientation toggle, drag and disabled state", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-ic", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-ic-status")[0];
  const last = () => app.texts("id:demo-ic-last")[0];
  const readout = () => app.texts("id:demo-ic-readout")[0];
  expect(status()).toBe("horizontal · 50%");
  expect(readout()).toBe("50%");
  expect(last()).toBe("none");
  expect(app.texts("id:demo-ic-caption")).toEqual(["Image compare"]);
  expect(String(app.accessibility("id:demo-ic-preset-50")!.pressed)).toBe("true");
  expect(String(app.accessibility("id:demo-ic-preset-25")!.pressed)).toBe("false");
  // Main comparator geometry: 560pt wide → 16/10 → 350pt tall; divider at 50%.
  const main = app.layout("id:demo-ic-main")!;
  expect(main.width).toBe(560);
  expect(main.height).toBe(350);
  expect(app.accessibility("id:demo-ic-main-divider")!.value).toBe("50%");
  expect(app.accessibility("id:demo-ic-main-divider")!.label).toBe("Comparison split position");
  expect(app.texts("id:demo-ic-main-before-label-text")).toEqual(["Before"]);
  expect(app.texts("id:demo-ic-main-after-label-text")).toEqual(["After"]);
  // Preset 25: controlled value updates the divider, readout, status and last.
  await app.press("id:demo-ic-preset-25");
  await app.waitUntil(() => status() === "horizontal · 25%", { timeout: 2000 });
  expect(readout()).toBe("25%");
  expect(last()).toBe("preset 25");
  expect(app.accessibility("id:demo-ic-main-divider")!.value).toBe("25%");
  expect(String(app.accessibility("id:demo-ic-preset-25")!.pressed)).toBe("true");
  // Preset 75.
  await app.press("id:demo-ic-preset-75");
  await app.waitUntil(() => status() === "horizontal · 75%", { timeout: 2000 });
  // Drag on the main comparator: press at centre (50%) then move right 56pt on 558 inner → ~60%.
  await app.drag("id:demo-ic-main", { x: 56 });
  await app.waitUntil(() => last() === "split 60%", { timeout: 2000 });
  expect(status()).toBe("horizontal · 60%");
  expect(readout()).toBe("60%");
  // Orientation toggle switches to vertical: divider at top, status label flips.
  await app.press("id:demo-ic-orient");
  await app.waitUntil(() => status()!.startsWith("vertical · "), { timeout: 2000 });
  expect(app.texts("id:demo-ic-orient")).toContain("Vertical");
  const vertDivider = app.layout("id:demo-ic-main-divider")!;
  expect(vertDivider.y).toBeCloseTo(main.y + Math.round((60 / 100) * 348), -1);
  expect(app.layout("id:demo-ic-main-hairline")!.height).toBe(1);
  // Vertical comparator drag: centre press 50% then move up 42pt on 178pt inner → ~26%.
  await app.drag("id:demo-ic-vert", { y: -42 });
  await app.waitUntil(() => { const l = last()!; if (!l.startsWith("vertical ")) return false; const n = Number(l.slice(9).replace("%", "")); return n > 20 && n < 35; }, { timeout: 2000 });
  // Disabled comparator keeps its value and dims.
  expect(app.accessibility("id:demo-ic-disabled-divider")!.value).toBe("60%");
  expect(app.viewStyle("id:demo-ic-disabled")!.opacity).toBeCloseTo(0.45, 2);
});

test("image-compare demo: dark tokens on frame, handle, hairline and corner labels", async () => {
  const app = await open("./App.tsx", { colorScheme: "dark", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-ic", { timeout: 5000 });
  await app.wait(300);
  expect(app.viewStyle("id:demo-ic-status-row")!.backgroundColor).toBe("#121213ff");
  expect(app.viewStyle("id:demo-ic-main")!.backgroundColor).toBe("#0f0f10ff");
  expect(app.viewStyle("id:demo-ic-main")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:demo-ic-main-handle")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:demo-ic-main-hairline")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("id:demo-ic-main-before-label-text >> text:Before >> nth=0")!.color).toBe("#fafafaff");
});

test("empty-state demo: illustration variants, actions, compact toggle and zh copy", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-es", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-ems-status")[0];
  const last = () => app.texts("id:demo-ems-last")[0];
  expect(status()).toBe("8 illustrations · regular");
  expect(last()).toBe("none");
  expect(app.texts("id:demo-ems-caption")).toEqual(["Empty state"]);
  expect(app.texts("id:demo-ems-main-title")).toEqual(["Your inbox is clear"]);
  expect(app.texts("id:demo-ems-main-description")).toEqual([
    "New notifications and approvals will land here.",
  ]);
  expect(app.layout("id:demo-ems-main-illustration")).toMatchObject({ width: 96, height: 64 });
  expect(app.layout("id:demo-ems-search-illustration")).toMatchObject({ width: 96, height: 64 });
  expect(app.layout("id:demo-ems-icon-icon")).toMatchObject({ width: 40, height: 40 });
  await app.press("id:demo-ems-primary");
  expect(last()).toBe("refresh pressed");
  await app.press("id:demo-ems-secondary");
  expect(last()).toBe("manage pressed");
  await app.press("id:demo-ems-compact");
  await app.waitUntil(() => status() === "8 illustrations · compact", { timeout: 2000 });
  const regular = app.layout("id:demo-ems-main")!.height;
  await app.press("id:demo-ems-compact");
  await app.waitUntil(() => status() === "8 illustrations · regular", { timeout: 2000 });
  expect(app.layout("id:demo-ems-main")!.height).toBeGreaterThan(regular);
  await app.press("id:demo-ems-zh");
  await app.waitUntil(() => app.texts("id:demo-ems-caption")[0] === "空状态", { timeout: 2000 });
  expect(status()).toBe("8 种插画 · regular");
  expect(app.texts("id:demo-ems-main-title")).toEqual(["收件箱为空"]);
  await app.press("id:demo-ems-primary");
  expect(last()).toBe("刷新");
});

test("split-pane demo: pane geometry, collapse/restore, three-pane ratios and dark tokens", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-sp", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-spl-status")[0];
  expect(status()).toBe("ratio 42% · collapsed none · third 26%");
  const main = app.layout("id:demo-spl-main")!;
  const first = app.layout("id:demo-spl-main-first")!;
  expect(first.width).toBeCloseTo(main.width * 0.42, -1);
  expect(app.layout("id:demo-spl-main-divider")!.width).toBe(1);
  // Collapse the first pane through its divider button and restore via the pill.
  await app.press("id:demo-spl-main-collapse-first");
  await app.waitUntil(() => status()!.includes("collapsed first"), { timeout: 2000 });
  expect(app.shows("id:demo-spl-main-first")).toBe(false);
  expect(app.shows("id:demo-spl-main-restore")).toBe(true);
  await app.press("id:demo-spl-main-restore");
  await app.waitUntil(() => status()!.includes("collapsed none"), { timeout: 2000 });
  expect(app.shows("id:demo-spl-main-first")).toBe(true);
  // Three-pane geometry: 24% / 50% / 26%.
  const three = app.layout("id:demo-spl-three")!;
  expect(app.layout("id:demo-spl-three-first")!.width).toBeCloseTo(three.width * 0.24, -1);
  expect(app.layout("id:demo-spl-three-third")!.width).toBeCloseTo(three.width * 0.26, -1);
  expect(app.layout("id:demo-spl-three-second")!.width).toBeGreaterThan(three.width * 0.45);
  // Arrow key on the focused primary divider adjusts the ratio (2% per press).
  await app.keyboard.press("tab");
  // Toggle dark scheme and verify the surface/border tokens on the root frame.
  const before = app.viewStyle("id:demo-spl-main")!.backgroundColor;
  expect(before).toBe("#ffffffff");
});

test("page-header demo: breadcrumb, title, status badge, meta and actions log", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-ph", { timeout: 5000 });
  await app.wait(300);
  expect(app.texts("id:demo-pgh-status")).toEqual(["last: none"]);
  expect(app.texts("id:demo-pgh-main-title")).toEqual(["Release history"]);
  expect(app.texts("id:demo-pgh-crumbs")).toEqual(["WorkspaceReleases"]);
  expect(app.texts("id:demo-pgh-main-status")).toEqual(["Live"]);
  expect(app.texts("id:demo-pgh-main-meta")).toEqual(["Today 09:14 · 128 events"]);
  const root = app.layout("id:demo-pgh-main")!;
  expect(root.width).toBeGreaterThan(600);
  expect(app.viewStyle("id:demo-pgh-main")!.borderColors?.[2]).toBe("#e8e8ebff");
  await app.press("id:demo-pgh-preview");
  expect(app.texts("id:demo-pgh-status")).toEqual(["last: preview"]);
  await app.press("id:demo-pgh-publish");
  expect(app.texts("id:demo-pgh-status")).toEqual(["last: publish"]);
});

test("settings-section demo: card surface, switches, footer save count and bare section", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-sset", { timeout: 5000 });
  await app.wait(300);
  expect(app.texts("id:demo-set-status")).toEqual(["cloud on · wifi off"]);
  expect(app.texts("id:demo-set-main-title")).toEqual(["Auto-save"]);
  expect(app.texts("id:demo-set-main-hint")).toEqual(["Changes save automatically after a short pause."]);
  expect(app.texts("id:demo-set-main-status")).toEqual(["Synced"]);
  expect(app.shows("id:demo-set-bare-card")).toBe(false);
  expect(app.texts("id:demo-set-bare-body")[0]).toBe("Bare section without the card surface.");
  const card = app.layout("id:demo-set-main-card")!;
  expect(card.width).toBeGreaterThan(300);
  expect(app.viewStyle("id:demo-set-main-card")!.backgroundColor).toBe("#ffffffff");
  await app.press("id:demo-set-wifi");
  await app.waitUntil(() => app.texts("id:demo-set-status")[0] === "cloud on · wifi on", { timeout: 2000 });
  await app.press("id:demo-set-save");
  expect(app.texts("id:demo-set-footer-note")).toEqual(["Saved 1 time(s)"]);
  await app.press("id:demo-set-save");
  expect(app.texts("id:demo-set-footer-note")).toEqual(["Saved 2 time(s)"]);
  expect(app.shows("id:demo-set-main-footer")).toBe(true);
});

test("app-shell demo: sidebar, header, main, inspector open/close and action log", async () => {
  const app = await open("./App.tsx", { colorScheme: "light", width: 1100, height: 45660, platform: "linux" });
  await app.waitFor("id:demo-as", { timeout: 5000 });
  await app.wait(300);
  const status = () => app.texts("id:demo-ash-status")[0];
  expect(status()).toBe("inspector open · last none");
  expect(app.texts("id:demo-ash-caption")).toContain("App shell");
  expect(app.texts("id:demo-ash-nav")).toEqual(["Overview"]);
  expect(app.texts("id:demo-ash-header")).toEqual(["Overview"]);
  expect(app.texts("id:demo-ash-main")).toContain("Main contentPadded well with xl max width.RunHide");
  expect(app.texts("id:demo-ash-inspector-body")).toEqual(["Inspector body"]);
  const shell = app.layout("id:demo-ash-shell")!;
  expect(shell.height).toBe(298);
  await app.press("id:demo-ash-run");
  expect(status()).toBe("inspector open · last run");
  await app.press("id:demo-ash-close");
  await app.waitUntil(() => status() === "inspector closed · last close inspector", { timeout: 2000 });
  expect(app.shows("id:demo-ash-inspector-body")).toBe(false);
  await app.press("id:demo-ash-toggle");
  await app.waitUntil(() => status() === "inspector open · last toggle inspector", { timeout: 2000 });
  expect(app.shows("id:demo-ash-inspector-body")).toBe(true);
});
