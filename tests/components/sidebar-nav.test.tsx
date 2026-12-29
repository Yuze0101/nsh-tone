import { expect, open, test } from "nsh/test";

test("ToneSidebarNav renders expanded groups, rows, badges and travelling active/hover overlays", async () => {
  const app = await open("./entries/sidebar-nav.tsx", { colorScheme: "light", width: 900, height: 1400, platform: "linux" });
  await app.waitFor("text:Sidebar nav fixtures", { timeout: 3000 });

  // Navigation landmark, group labels and row accessibility.
  const root = app.accessibility("id:sn-basic")!;
  expect(root.role).toBe("navigation");
  expect(root.label).toBe("Sidebar navigation");
  expect(app.texts("id:sn-basic-group-label-0")).toEqual(["Workspace"]);
  expect(app.texts("id:sn-basic-group-label-1")).toEqual(["Manage"]);
  const inbox = app.accessibility("id:sn-basic-item-inbox")!;
  expect(inbox.role).toBe("button");
  expect(inbox.name).toBe("Inbox 4");
  expect(inbox.current).toBe("page");
  const projects = app.accessibility("id:sn-basic-item-projects")!;
  expect(projects.name).toBe("Projects");
  expect(projects.expanded).toBe(false);
  expect(projects.current).toBeUndefined();
  expect(app.accessibility("id:sn-basic-item-billing")!.name).toBe("Billing Pro");
  expect(app.accessibility("id:sn-basic-item-members")!.current).toBeUndefined();

  // Expanded rows are 33pt tall in a 240pt column; active overlay fills the row.
  expect(app.layout("id:sn-basic")!.width).toBe(240);
  for (const id of ["inbox", "projects", "members", "settings", "billing", "audit"]) {
    expect(app.layout(`id:sn-basic-item-${id}`)!.height).toBe(33);
    expect(app.viewStyle(`id:sn-basic-item-${id}`)!.cornerRadii).toEqual([10, 10, 10, 10]);
  }
  expect(app.layout("id:sn-basic-item-inbox")!.y).toBe(app.layout("id:sn-basic-active")!.y);
  expect(app.layout("id:sn-basic-item-inbox")!.x).toBe(app.layout("id:sn-basic-active")!.x);
  expect(app.viewStyle("id:sn-basic-active")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:sn-basic-active")!.cornerRadii).toEqual([10, 10, 10, 10]);

  // Typography: group label 13/500 muted, active label 14/500 ink, inactive secondary.
  const groupLabel = app.spanStyle("id:sn-basic-group-label-0 >> text:Workspace >> nth=0")!;
  expect(groupLabel.fontSize).toBe(13);
  expect(groupLabel.fontWeight).toBe(500);
  expect(groupLabel.lineHeight).toBe(18);
  expect(groupLabel.color).toBe("#4c4c52ff");
  const activeLabel = app.spanStyle("id:sn-basic-item-inbox-label >> text:Inbox >> nth=0")!;
  expect(activeLabel.fontSize).toBe(14);
  expect(activeLabel.fontWeight).toBe(500);
  expect(activeLabel.lineHeight).toBe(20);
  expect(activeLabel.color).toBe("#09090bff");
  expect(app.spanStyle("id:sn-basic-item-members-label >> text:Members >> nth=0")!.color).toBe("#323236ff");

  // Leading icon is 14pt; badge pill is 6pt radius on subtle paper with 12pt tabular text.
  expect(app.layout("id:sn-basic-item-inbox-icon")!.width).toBe(14);
  expect(app.layout("id:sn-basic-item-inbox-icon")!.height).toBe(14);
  const badge = app.viewStyle("id:sn-basic-item-inbox-badge")!;
  expect(badge.backgroundColor).toBe("#fafafaff");
  expect(badge.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:sn-basic-item-inbox-badge")!.height).toBe(20);
  const badgeText = app.spanStyle("id:sn-basic-item-inbox-badge-text >> text:4 >> nth=0")!;
  expect(badgeText.fontSize).toBe(12);
  expect(badgeText.fontWeight).toBe(500);
  expect(badgeText.color).toBe("#323236ff");
  expect(app.texts("id:sn-basic-item-billing-badge-text")).toEqual(["Pro"]);
  expect(app.layout("id:sn-basic-item-inbox-label")!.x).toBeLessThan(app.layout("id:sn-basic-item-inbox-badge")!.x);

  // Hover shows the travelling hover fill and lifts the label to ink; leaving clears it.
  await app.hover("id:sn-basic-item-members");
  await app.waitUntil(() => app.viewStyle("id:sn-basic-hover")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  expect(app.shows("id:sn-basic-hover")).toBe(true);
  expect(app.layout("id:sn-basic-hover")!.y).toBe(app.layout("id:sn-basic-item-members")!.y);
  expect(app.spanStyle("id:sn-basic-item-members-label >> text:Members >> nth=0")!.color).toBe("#09090bff");
  await app.hover("id:sn-basic-item-inbox");
  expect(app.shows("id:sn-basic-hover")).toBe(false);
  await app.hover("id:sn-basic-item-members");
  await app.waitUntil(() => app.shows("id:sn-basic-hover"), { timeout: 1500 });
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:sn-basic-hover"), { timeout: 1500 });
  expect(app.spanStyle("id:sn-basic-item-members-label >> text:Members >> nth=0")!.color).toBe("#323236ff");

  // Pressing a leaf selects it, moves the active overlay and updates accessibility current.
  await app.press("id:sn-basic-item-members");
  await app.waitFor("text:active members · log select members", { timeout: 2000 });
  expect(app.accessibility("id:sn-basic-item-members")!.current).toBe("page");
  expect(app.accessibility("id:sn-basic-item-inbox")!.current).toBeUndefined();
  expect(app.layout("id:sn-basic-active")!.y).toBe(app.layout("id:sn-basic-item-members")!.y);
  expect(app.spanStyle("id:sn-basic-item-members-label >> text:Members >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:sn-basic-item-inbox-label >> text:Inbox >> nth=0")!.color).toBe("#323236ff");
});

test("ToneSidebarNav nests collapsible submenus and auto-expands the active child's parent", async () => {
  const app = await open("./entries/sidebar-nav.tsx", { colorScheme: "light", width: 900, height: 1400, platform: "linux" });
  await app.waitFor("text:Sidebar nav fixtures", { timeout: 3000 });

  // Mobile starts active, so Projects starts expanded with the child marked current.
  expect(app.accessibility("id:sn-nested-item-projects")!.expanded).toBe(true);
  expect(app.accessibility("id:sn-nested-item-projects")!.current).toBeUndefined();
  expect(app.shows("id:sn-nested-sub-projects")).toBe(true);
  const mobile = app.accessibility("id:sn-nested-sub-mobile")!;
  expect(mobile.role).toBe("button");
  expect(mobile.name).toBe("Mobile 2");
  expect(mobile.current).toBe("page");
  expect(app.accessibility("id:sn-nested-sub-website")!.current).toBeUndefined();
  expect(app.layout("id:sn-nested-active")!.y).toBe(app.layout("id:sn-nested-item-projects")!.y);

  // Submenu panel indents 16pt with a 1pt start border and 10pt start padding.
  const panel = app.layout("id:sn-nested-sub-projects")!;
  const parentRow = app.layout("id:sn-nested-item-projects")!;
  expect(panel.x).toBe(parentRow.x + 16);
  expect(panel.width).toBe(224);
  expect(panel.height).toBe(56);
  const subWeb = app.layout("id:sn-nested-sub-website")!;
  expect(subWeb.x).toBe(panel.x + 11);
  expect(subWeb.width).toBe(213);
  expect(subWeb.height).toBe(27);

  // Sub row tokens: active selected fill + ink label; inactive secondary ink; 13pt/500.
  expect(app.viewStyle("id:sn-nested-sub-mobile")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:sn-nested-sub-mobile")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:sn-nested-sub-website")!.backgroundColor).toBeUndefined();
  const mobileLabel = app.spanStyle("id:sn-nested-sub-mobile-label >> text:Mobile >> nth=0")!;
  expect(mobileLabel.fontSize).toBe(13);
  expect(mobileLabel.fontWeight).toBe(500);
  expect(mobileLabel.lineHeight).toBe(18);
  expect(mobileLabel.color).toBe("#09090bff");
  expect(app.spanStyle("id:sn-nested-sub-website-label >> text:Website >> nth=0")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:sn-nested-sub-mobile-badge >> text:2 >> nth=0")!.color).toBe("#4c4c52ff");
  expect(app.spanStyle("id:sn-nested-sub-mobile-badge >> text:2 >> nth=0")!.fontSize).toBe(13);

  // Hover on an inactive sub row fills hover and lifts its label; active row keeps its fill.
  await app.hover("id:sn-nested-sub-website");
  await app.waitUntil(() => app.viewStyle("id:sn-nested-sub-website")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  expect(app.spanStyle("id:sn-nested-sub-website-label >> text:Website >> nth=0")!.color).toBe("#09090bff");
  await app.hover("id:sn-nested-sub-mobile");
  await app.waitUntil(() => app.viewStyle("id:sn-nested-sub-website")?.backgroundColor === undefined, { timeout: 1500 });
  expect(app.viewStyle("id:sn-nested-sub-mobile")!.backgroundColor).toBe("#09090b0f");

  // Pressing the parent toggles its disclosure without selecting or calling onSelect.
  await app.press("id:sn-nested-item-projects");
  await app.waitUntil(() => app.accessibility("id:sn-nested-item-projects")!.expanded === false, { timeout: 1500 });
  expect(app.texts("id:sn-nested-status")).toEqual(["active mobile · log none"]);
  await app.waitUntil(() => !app.shows("id:sn-nested-sub-projects"), { timeout: 1500 });
  expect(app.shows("id:sn-nested-item-projects-chevron")).toBe(true);

  // Activating a child from outside expands its parent again and marks the child current.
  await app.press("id:sn-activate-website");
  await app.waitFor("text:active website · log activate website", { timeout: 2000 });
  await app.waitFor("id:sn-nested-sub-projects", { timeout: 2000 });
  expect(app.accessibility("id:sn-nested-item-projects")!.expanded).toBe(true);
  expect(app.accessibility("id:sn-nested-sub-website")!.current).toBe("page");
  expect(app.accessibility("id:sn-nested-sub-mobile")!.current).toBeUndefined();
  expect(app.viewStyle("id:sn-nested-sub-website")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:sn-nested-sub-mobile")!.backgroundColor).toBeUndefined();

  // Choosing a submenu entry reports its id and keeps the parent expanded.
  await app.press("id:sn-nested-sub-website");
  await app.waitFor("text:active website · log select website", { timeout: 2000 });
  expect(app.accessibility("id:sn-nested-item-projects")!.expanded).toBe(true);

  // Collapsing the active parent sticks; a later activeId change re-expands it.
  await app.press("id:sn-nested-item-projects");
  await app.waitUntil(() => !app.shows("id:sn-nested-sub-projects"), { timeout: 1500 });
  await app.press("id:sn-activate-mobile");
  await app.waitFor("text:active mobile · log activate mobile", { timeout: 2000 });
  await app.waitFor("id:sn-nested-sub-projects", { timeout: 2000 });
  expect(app.accessibility("id:sn-nested-sub-mobile")!.current).toBe("page");
  expect(app.layout("id:sn-nested-active")!.y).toBe(app.layout("id:sn-nested-item-projects")!.y);
});

test("ToneSidebarNav collapsed rail shows tooltips, flyout submenus and icon-only selection", async () => {
  const app = await open("./entries/sidebar-nav.tsx", { colorScheme: "light", width: 900, height: 1400, platform: "linux" });
  await app.waitFor("text:Sidebar nav fixtures", { timeout: 3000 });

  // Collapsed geometry: 60pt wide, 32pt icon rows, group labels and row labels hidden.
  expect(app.layout("id:sn-collapsed")!.width).toBe(60);
  expect(app.layout("id:sn-collapsed")!.height).toBe(216);
  const inboxRow = app.layout("id:sn-collapsed-item-inbox")!;
  expect(inboxRow.width).toBe(60);
  expect(inboxRow.height).toBe(32);
  expect(app.shows("id:sn-collapsed-group-label-0")).toBe(false);
  expect(app.shows("id:sn-collapsed-item-inbox-label")).toBe(false);
  expect(app.shows("id:sn-collapsed-item-inbox-badge")).toBe(false);
  expect(app.layout("id:sn-collapsed-active")!.height).toBe(32);
  expect(app.layout("id:sn-collapsed-active")!.width).toBe(60);
  expect(app.viewStyle("id:sn-collapsed-active")!.backgroundColor).toBe("#09090b0f");
  const inbox = app.accessibility("id:sn-collapsed-item-inbox")!;
  expect(inbox.name).toBe("Inbox");
  expect(inbox.current).toBe("page");
  const projects = app.accessibility("id:sn-collapsed-item-projects")!;
  expect(projects.name).toBe("Projects");
  expect(app.layout("id:sn-collapsed-item-projects")!.height).toBe(32);

  // Hovering a leaf shows the hover fill and its right-side tooltip after the delay.
  await app.hover("id:sn-collapsed-item-members");
  await app.waitUntil(() => app.viewStyle("id:sn-collapsed-hover")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  expect(app.layout("id:sn-collapsed-hover")!.width).toBe(60);
  await app.waitFor("id:sn-collapsed-tooltip-members", { timeout: 3000 });
  expect(app.texts("id:sn-collapsed-tooltip-members")).toEqual(["Members"]);
  const tip = app.layout("id:sn-collapsed-tooltip-members")!;
  expect(tip.x).toBe(280 + 60 + 6);
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:sn-collapsed-hover"), { timeout: 1500 });
  await app.waitUntil(() => !app.shows("id:sn-collapsed-tooltip-members"), { timeout: 3000 });

  // A leaf press selects and logs even in the collapsed rail.
  await app.press("id:sn-collapsed-item-inbox");
  await app.waitFor("text:active inbox · log select inbox", { timeout: 2000 });

  // Pressing a parent opens its right-side flyout (10pt offset, 192pt wide, 6pt inset).
  await app.press("id:sn-collapsed-item-projects");
  await app.waitFor("id:sn-collapsed-flyout-projects", { timeout: 2000 });
  expect(app.accessibility("id:sn-collapsed-item-projects")!.expanded).toBe(true);
  const flyout = app.layout("id:sn-collapsed-flyout-projects")!;
  expect(flyout.x).toBe(280 + 60 + 10);
  expect(flyout.width).toBe(192);
  expect(app.texts("id:sn-collapsed-flyout-projects-header")).toEqual(["Projects"]);
  const header = app.spanStyle("id:sn-collapsed-flyout-projects-header >> text:Projects >> nth=0")!;
  expect(header.fontSize).toBe(13);
  expect(header.fontWeight).toBe(600);
  expect(header.color).toBe("#4c4c52ff");
  expect(app.shows("id:sn-collapsed-sub-website")).toBe(true);
  expect(app.shows("id:sn-collapsed-sub-mobile")).toBe(true);
  expect(app.viewStyle("id:sn-collapsed-sub-mobile")!.backgroundColor).toBeUndefined();
  expect(app.layout("id:sn-collapsed-sub-mobile")!.height).toBe(30);

  // Inactive flyout rows hover to the hover fill + ink; selecting closes the flyout.
  await app.hover("id:sn-collapsed-sub-website");
  await app.waitUntil(() => app.viewStyle("id:sn-collapsed-sub-website")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  expect(app.spanStyle("id:sn-collapsed-sub-website-label >> text:Website >> nth=0")!.color).toBe("#09090bff");
  await app.press("id:sn-collapsed-sub-mobile");
  await app.waitFor("text:active mobile · log select mobile", { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:sn-collapsed-flyout-projects"), { timeout: 2000 });
  expect(app.accessibility("id:sn-collapsed-item-projects")!.expanded).toBe(false);
  expect(app.layout("id:sn-collapsed-active")!.y).toBe(app.layout("id:sn-collapsed-item-projects")!.y);
  expect(app.accessibility("id:sn-collapsed-item-projects")!.current).toBeUndefined();

  // Reopening shows the chosen child in the active fill and Escape dismisses the flyout.
  await app.press("id:sn-collapsed-item-projects");
  await app.waitFor("id:sn-collapsed-flyout-projects", { timeout: 2000 });
  expect(app.viewStyle("id:sn-collapsed-sub-mobile")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("id:sn-collapsed-sub-mobile-label >> text:Mobile >> nth=0")!.color).toBe("#09090bff");
  expect(app.accessibility("id:sn-collapsed-sub-mobile")!.current).toBe("page");
  expect(app.viewStyle("id:sn-collapsed-sub-website")!.backgroundColor).toBeUndefined();
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:sn-collapsed-flyout-projects"), { timeout: 2000 });

  // Another collapsed leaf routes through the tooltip wrapper and selects.
  await app.press("id:sn-collapsed-item-members");
  await app.waitFor("text:active members · log select members", { timeout: 2000 });
  expect(app.accessibility("id:sn-collapsed-item-members")!.current).toBe("page");
  expect(app.layout("id:sn-collapsed-active")!.y).toBe(app.layout("id:sn-collapsed-item-members")!.y);
});

test("ToneSidebarNav handles zh/rtl locales, custom aria labels and JSX icons", async () => {
  const app = await open("./entries/sidebar-nav.tsx", { colorScheme: "light", width: 900, height: 1400, platform: "linux" });
  await app.waitFor("text:Sidebar nav fixtures", { timeout: 3000 });

  // zh default landmark copy.
  expect(app.accessibility("id:sn-zh")!.label).toBe("侧边导航");
  expect(app.accessibility("id:sn-zh-item-members")!.current).toBe("page");

  // Explicit ariaLabel wins over the default; RTL mirrors leading and trailing content.
  expect(app.accessibility("id:sn-rtl")!.label).toBe("التنقل الجانبي");
  const rtlLabel = app.layout("id:sn-rtl-item-inbox-label")!;
  const rtlBadge = app.layout("id:sn-rtl-item-inbox-badge")!;
  const rtlRow = app.layout("id:sn-rtl-item-inbox")!;
  expect(rtlLabel.x).toBeGreaterThan(rtlBadge.x);
  expect(rtlBadge.x).toBeLessThan(rtlRow.x + rtlRow.width);
  expect(app.viewStyle("id:sn-rtl-active")!.backgroundColor).toBe("#09090b0f");

  // Custom JSX icon renders in place of a bundled lucide glyph.
  expect(app.shows("id:sn-custom-icon")).toBe(true);
  expect(app.accessibility("id:sn-custom-item-doc")!.name).toBe("A Docs");
  expect(app.accessibility("id:sn-custom-item-doc")!.current).toBe("page");
  expect(app.viewStyle("id:sn-custom-active")!.backgroundColor).toBe("#09090b0f");
});

test("ToneSidebarNav recolours in dark scheme and fits a narrow viewport", async () => {
  const app = await open("./entries/sidebar-nav.tsx", { colorScheme: "light", width: 900, height: 1400, platform: "linux" });
  await app.waitFor("text:Sidebar nav fixtures", { timeout: 3000 });
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:root")?.backgroundColor === "#0a0a0bff", { timeout: 1500 });

  expect(app.viewStyle("id:sn-basic-active")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:sn-basic-item-inbox-label >> text:Inbox >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:sn-basic-item-members-label >> text:Members >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:sn-basic-group-label-0 >> text:Workspace >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:sn-basic-item-inbox-badge")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:sn-basic-item-inbox-badge-text >> text:4 >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.viewStyle("id:sn-nested-sub-mobile")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:sn-nested-sub-mobile-label >> text:Mobile >> nth=0")!.color).toBe("#fafafaff");
  await app.hover("id:sn-basic-item-members");
  await app.waitUntil(() => app.viewStyle("id:sn-basic-hover")?.backgroundColor === "#ffffff11", { timeout: 1500 });
  await app.hover("id:sn-rtl-item-members");
  await app.press("id:sn-rtl-item-members");
  await app.waitUntil(() => app.spanStyle("id:sn-rtl-item-members-label >> text:Members >> nth=0")?.color === "#fafafaff", { timeout: 1500 });

  // Toggling back restores light tokens.
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:root")?.backgroundColor !== "#0a0a0bff", { timeout: 1500 });
  expect(app.viewStyle("id:sn-basic-active")!.backgroundColor).toBe("#09090b0f");

  // Narrow viewport: nav fills 358pt, the long label truncates within the row, and submenu rows fit.
  const narrow = await open("./entries/sidebar-nav-narrow.tsx", { colorScheme: "light", width: 390, height: 700, platform: "linux" });
  await narrow.waitFor("text:narrow sidebar nav fixture", { timeout: 3000 });
  expect(narrow.layout("id:sn-narrow")!.width).toBe(358);
  const longRow = narrow.layout("id:sn-narrow-item-inbox")!;
  const longLabel = narrow.layout("id:sn-narrow-item-inbox-label")!;
  expect(longRow.width).toBe(358);
  expect(longLabel.x + longLabel.width).toBeLessThanOrEqual(longRow.x + longRow.width);
  expect(longLabel.height).toBe(20);
  expect(narrow.shows("id:sn-narrow-item-inbox-badge")).toBe(true);
  expect(narrow.accessibility("id:sn-narrow-item-inbox")!.name).toContain("Inbox with a very long navigation label");
  expect(narrow.layout("id:sn-narrow-sub-projects")!.width).toBe(358 - 16);
  expect(narrow.layout("id:sn-narrow-sub-mobile")!.width).toBe(358 - 16 - 11);
  await narrow.press("id:sn-narrow-sub-website");
  await narrow.waitFor("text:active website", { timeout: 2000 });
});
