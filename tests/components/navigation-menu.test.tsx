import { expect, open, test } from "nsh/test";
import {
  isNavigationMenuWide,
  NAVIGATION_MENU_BADGE_PAD_X,
  NAVIGATION_MENU_BADGE_PAD_Y,
  NAVIGATION_MENU_CLOSE_DELAY,
  NAVIGATION_MENU_COLLISION_PADDING,
  NAVIGATION_MENU_CONTENT_OFFSET,
  NAVIGATION_MENU_CONTENT_OPACITY_MS,
  NAVIGATION_MENU_CONTENT_SHIFT_MS,
  NAVIGATION_MENU_CHEVRON_ROTATE_MS,
  NAVIGATION_MENU_CHEVRON_SIZE,
  NAVIGATION_MENU_DESCRIPTION_LEADING,
  NAVIGATION_MENU_GRID_GAP,
  NAVIGATION_MENU_HEIGHT_MARGIN,
  NAVIGATION_MENU_HOVER_SPRING,
  NAVIGATION_MENU_ITEM_GAP,
  NAVIGATION_MENU_ITEM_PX,
  NAVIGATION_MENU_LINK_GAP,
  NAVIGATION_MENU_LINK_ICON,
  NAVIGATION_MENU_LINK_ICON_TOP,
  NAVIGATION_MENU_LINK_PAD,
  NAVIGATION_MENU_MAX_PANEL_HEIGHT,
  NAVIGATION_MENU_NARROW_GRID_WIDTH,
  NAVIGATION_MENU_OPEN_DELAY,
  NAVIGATION_MENU_PANEL_PADDING,
  NAVIGATION_MENU_POPUP_EXIT_MS,
  NAVIGATION_MENU_POPUP_LESS,
  NAVIGATION_MENU_POPUP_OPACITY_MS,
  NAVIGATION_MENU_POPUP_TRANSFORM_MS,
  NAVIGATION_MENU_REDUCED_MS,
  NAVIGATION_MENU_SIDE_OFFSET,
  NAVIGATION_MENU_TITLE_GAP,
  NAVIGATION_MENU_TWO_COLUMN_BREAKPOINT,
  NAVIGATION_MENU_VIEWPORT_LESS,
  NAVIGATION_MENU_WIDE_GRID_WIDTH,
  resolveNavigationMenuColumns,
  resolveNavigationMenuGridWidth,
  resolveNavigationMenuLabel,
  resolveNavigationMenuMaxHeight,
  resolveNavigationMenuMaxWidth,
  resolveNavigationMenuPanelWidth,
  resolveNavigationMenuPopupTransform,
} from "nsh-tone";

async function boot(
  colorScheme: "light" | "dark" = "light",
  reducedMotion = false,
  width = 1000,
  height = 900
) {
  const app = await open("./entries/navigation-menu.tsx", {
    colorScheme,
    width,
    height,
    platform: "linux",
    reducedMotion,
  });
  await app.waitFor("text:NavigationMenu fixtures", { timeout: 3000 });
  return app;
}

const openEntries = (app: any): string[] => {
  const text = app.texts("id:nm-open-log")[0] ?? "";
  return text.replace(/^open:/, "") === "none" ? [] : text.replace(/^open:/, "").split("|");
};

const pickEntries = (app: any): string[] => {
  const text = app.texts("id:nm-pick-log")[0] ?? "";
  return text.replace(/^pick:/, "") === "none" ? [] : text.replace(/^pick:/, "").split("|");
};

const ctrlEntries = (app: any): string[] => {
  const text = app.texts("id:nm-ctrl-log")[0] ?? "";
  return text.replace(/^ctrl:/, "") === "none" ? [] : text.replace(/^ctrl:/, "").split("|");
};

test("NavigationMenu helpers: constants, labels and responsive panel geometry", () => {
  expect(NAVIGATION_MENU_OPEN_DELAY).toBe(60);
  expect(NAVIGATION_MENU_CLOSE_DELAY).toBe(160);
  expect(NAVIGATION_MENU_SIDE_OFFSET).toBe(8);
  expect(NAVIGATION_MENU_COLLISION_PADDING).toBe(12);
  expect(NAVIGATION_MENU_ITEM_GAP).toBe(4);
  expect(NAVIGATION_MENU_ITEM_PX).toBe(12);
  expect(NAVIGATION_MENU_CHEVRON_SIZE).toBe(13);
  expect(NAVIGATION_MENU_CHEVRON_ROTATE_MS).toBe(160);
  expect(NAVIGATION_MENU_POPUP_OPACITY_MS).toBe(160);
  expect(NAVIGATION_MENU_POPUP_TRANSFORM_MS).toBe(180);
  expect(NAVIGATION_MENU_POPUP_EXIT_MS).toBe(110);
  expect(NAVIGATION_MENU_REDUCED_MS).toBe(120);
  expect(NAVIGATION_MENU_CONTENT_OPACITY_MS).toBe(180);
  expect(NAVIGATION_MENU_CONTENT_SHIFT_MS).toBe(220);
  expect(NAVIGATION_MENU_CONTENT_OFFSET).toBe(14);
  expect(NAVIGATION_MENU_PANEL_PADDING).toBe(8);
  expect(NAVIGATION_MENU_NARROW_GRID_WIDTH).toBe(280);
  expect(NAVIGATION_MENU_WIDE_GRID_WIDTH).toBe(460);
  expect(NAVIGATION_MENU_GRID_GAP).toBe(4);
  expect(NAVIGATION_MENU_TWO_COLUMN_BREAKPOINT).toBe(640);
  expect(NAVIGATION_MENU_MAX_PANEL_HEIGHT).toBe(360);
  expect(NAVIGATION_MENU_HEIGHT_MARGIN).toBe(96);
  expect(NAVIGATION_MENU_VIEWPORT_LESS).toBe(32);
  expect(NAVIGATION_MENU_POPUP_LESS).toBe(16);
  expect(NAVIGATION_MENU_LINK_GAP).toBe(10);
  expect(NAVIGATION_MENU_LINK_PAD).toBe(10);
  expect(NAVIGATION_MENU_LINK_ICON).toBe(16);
  expect(NAVIGATION_MENU_LINK_ICON_TOP).toBe(2);
  expect(NAVIGATION_MENU_TITLE_GAP).toBe(6);
  expect(NAVIGATION_MENU_BADGE_PAD_X).toBe(6);
  expect(NAVIGATION_MENU_BADGE_PAD_Y).toBe(2);
  expect(NAVIGATION_MENU_DESCRIPTION_LEADING).toBe(1.625);
  expect(NAVIGATION_MENU_HOVER_SPRING).toEqual({
    type: "spring",
    stiffness: 520,
    damping: 38,
    mass: 0.9,
  });

  expect(resolveNavigationMenuLabel("en")).toBe("Main navigation");
  expect(resolveNavigationMenuLabel("zh-CN")).toBe("主导航");
  expect(resolveNavigationMenuLabel("zh-TW")).toBe("主导航");
  expect(resolveNavigationMenuLabel(undefined)).toBe("Main navigation");

  expect(isNavigationMenuWide({ columns: 2 })).toBe(true);
  expect(isNavigationMenuWide({ columns: 2, links: [] })).toBe(true);
  expect(isNavigationMenuWide({ links: [1, 2, 3, 4] })).toBe(true);
  expect(isNavigationMenuWide({ links: [1, 2, 3] })).toBe(false);
  expect(isNavigationMenuWide({ columns: 1, links: [1, 2, 3, 4, 5] })).toBe(true);
  expect(isNavigationMenuWide({})).toBe(false);

  expect(resolveNavigationMenuGridWidth(true, 1024)).toBe(460);
  expect(resolveNavigationMenuGridWidth(true, 480)).toBe(448);
  expect(resolveNavigationMenuGridWidth(true, 20)).toBe(0);
  expect(resolveNavigationMenuGridWidth(false, 1024)).toBe(280);
  expect(resolveNavigationMenuGridWidth(false, 300)).toBe(268);
  expect(resolveNavigationMenuGridWidth(false, 20)).toBe(0);
  expect(resolveNavigationMenuGridWidth(false, Number.NaN)).toBe(280);
  expect(resolveNavigationMenuGridWidth(true, Number.NaN)).toBe(460);

  expect(resolveNavigationMenuColumns(true, 1024)).toBe(2);
  expect(resolveNavigationMenuColumns(true, 640)).toBe(2);
  expect(resolveNavigationMenuColumns(true, 639)).toBe(1);
  expect(resolveNavigationMenuColumns(false, 1024)).toBe(1);
  expect(resolveNavigationMenuColumns(true, Number.NaN)).toBe(2);

  expect(resolveNavigationMenuPanelWidth(true, 1024)).toBe(476);
  expect(resolveNavigationMenuPanelWidth(false, 1024)).toBe(296);
  expect(resolveNavigationMenuPanelWidth(true, 480)).toBe(464);
  expect(resolveNavigationMenuPanelWidth(true, 20)).toBe(16);

  expect(resolveNavigationMenuMaxWidth(1000)).toBe(984);
  expect(resolveNavigationMenuMaxWidth(10)).toBe(0);
  expect(resolveNavigationMenuMaxWidth(Number.NaN)).toBe(1008);

  expect(resolveNavigationMenuMaxHeight(800)).toBe(360);
  expect(resolveNavigationMenuMaxHeight(400)).toBe(304);
  expect(resolveNavigationMenuMaxHeight(90)).toBe(0);
  expect(resolveNavigationMenuMaxHeight(Number.NaN)).toBe(360);

  expect(resolveNavigationMenuPopupTransform("bottom")).toBe("translateY(-4px) scale(0.95)");
  expect(resolveNavigationMenuPopupTransform("top")).toBe("translateY(4px) scale(0.96)");
  expect(resolveNavigationMenuPopupTransform("left")).toBe("translateX(4px) scale(0.96)");
  expect(resolveNavigationMenuPopupTransform("right")).toBe("translateX(-4px) scale(0.96)");
});

test("ToneNavigationMenu renders links, triggers, default-open zh panel, hover pill and panel switching", async () => {
  const app = await boot();

  // Navigation landmark, list and item roles.
  const nav = app.accessibility("id:nm")!;
  expect(nav.role).toBe("navigation");
  expect(nav.label).toBe("Main navigation");
  const list = app.accessibility("id:nm-list")!;
  expect(list.role).toBe("list");
  expect(list.children!.length).toBe(6);
  expect(app.accessibility("id:nm-trigger-0")).toMatchObject({
    role: "button",
    label: "Styles",
    expanded: false,
  });
  expect(app.accessibility("id:nm-trigger-1")!.label).toBe("Sync & Reports");
  expect(app.accessibility("id:nm-link-2")).toMatchObject({ role: "link", label: "Pricing" });
  expect(app.accessibility("id:nm-link-3")).toMatchObject({ role: "button", label: "v2.0" });
  expect(app.accessibility("id:nm-trigger-4")!.label).toBe("Custom");
  expect(app.accessibility("id:nm-trigger-5")!.label).toBe("Docs");

  // Trigger geometry and label typography before opening.
  const trig0 = app.layout("id:nm-trigger-0")!;
  expect(trig0.height).toBe(32);
  expect(app.spanStyle("id:nm-label-0 >> text:Styles >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#323236ff",
  });
  expect(app.layout("id:nm-chevron-0")).toMatchObject({ width: 13, height: 13 });
  expect(app.layout("id:nm-hover")).toBeNull();

  // Default-open zh menu (top/end, sideOffset 12): top placement, end alignment, localized label.
  const topNav = app.accessibility("id:nm-top")!;
  expect(topNav.role).toBe("navigation");
  expect(topNav.label).toBe("主导航");
  expect(app.accessibility("role:button[指南]")!.expanded).toBe(true);
  expect(app.accessibility("role:button[关于]")!.expanded ?? false).toBe(false);
  expect(app.texts("id:nm-top-panel-0").join("|")).toContain("快速开始");
  const topTrigger = app.layout("id:nm-top-trigger-0")!;
  const topPanel = app.layout("id:nm-top-panel-0")!;
  expect(topPanel.width).toBe(296);
  expect(topPanel.y + topPanel.height).toBeLessThanOrEqual(topTrigger.y - 12);
  expect(Math.abs(topPanel.x + topPanel.width - (topTrigger.x + topTrigger.width))).toBeLessThanOrEqual(2);

  // Escape closes the default-open panel (cancel) and returns focus to its trigger.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-top-panel-0"), { timeout: 2000 });
  expect(openEntries(app)).toContain("top:guide:false:cancel");
  expect(app.accessibility("role:button[指南]")!.expanded).toBe(false);

  // Hovering a plain link shows the shared hover pill at its bounds without opening a panel.
  await app.hover("id:nm-link-2");
  await app.waitFor("id:nm-hover", { timeout: 2000 });
  const link2 = app.layout("id:nm-link-2")!;
  expect(app.layout("id:nm-hover")).toMatchObject({
    x: link2.x,
    y: link2.y,
    width: link2.width,
    height: link2.height,
  });
  expect(app.viewStyle("id:nm-hover")).toMatchObject({
    backgroundColor: "#09090b0a",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.spanStyle("id:nm-label-2 >> text:Pricing >> nth=0")!.color).toBe("#09090bff");
  expect(openEntries(app)).not.toContain("nm:pricing:true:hover");
  await app.hover("id:root-title");
  await app.waitUntil(() => app.layout("id:nm-hover") === null, { timeout: 2000 });
  expect(app.spanStyle("id:nm-label-2 >> text:Pricing >> nth=0")!.color).toBe("#323236ff");

  // Hovering a panel trigger opens it after the hover delay: selected fill, ink label, hover pill.
  await app.hover("id:nm-trigger-0");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  await app.waitUntil(() => openEntries(app).some((e) => e === "nm:system:true:hover"), {
    timeout: 2000,
  });
  expect(app.accessibility("id:nm-trigger-0")!.expanded).toBe(true);
  expect(app.viewStyle("id:nm-trigger-0")).toMatchObject({
    backgroundColor: "#09090b0f",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.spanStyle("id:nm-label-0 >> text:Styles >> nth=0")!.color).toBe("#09090bff");
  expect(app.layout("id:nm-hover")).toMatchObject({
    x: trig0.x,
    y: trig0.y,
    width: trig0.width,
    height: trig0.height,
  });

  // Wide two-column glass panel: 476pt content width, 460pt grid, 228pt columns.
  const panel0 = app.layout("id:nm-panel-0")!;
  expect(panel0.width).toBe(476);
  expect(panel0.x).toBeGreaterThanOrEqual(trig0.x);
  expect(panel0.x).toBeLessThanOrEqual(trig0.x + 1);
  expect(panel0.y).toBeGreaterThanOrEqual(trig0.y + trig0.height + 8);
  expect(panel0.y).toBeLessThanOrEqual(trig0.y + trig0.height + 10);
  const grid0 = app.layout("id:nm-panel-grid-0")!;
  expect(grid0.width).toBe(460);
  expect(grid0.x).toBe(panel0.x + 8);
  const item00 = app.layout("id:nm-panel-item-0-0")!;
  const item01 = app.layout("id:nm-panel-item-0-1")!;
  const item02 = app.layout("id:nm-panel-item-0-2")!;
  expect(item00.width).toBe(228);
  expect(item01.width).toBe(228);
  expect(item01.x).toBe(item00.x + 228 + 4);
  expect(item01.y).toBe(item00.y);
  expect(item02.x).toBe(item00.x);
  expect(item02.y).toBeGreaterThanOrEqual(item00.y + item00.height + 4);

  // Row anatomy: 10pt padding, 16pt icon at +2pt top, title/badge row, description leading.
  const row00 = app.layout("id:nm-panel-link-0-0")!;
  expect(app.layout("id:nm-panel-link-icon-0-0")).toMatchObject({
    x: row00.x + 10,
    y: row00.y + 12,
    width: 16,
    height: 16,
  });
  expect(app.spanStyle("id:nm-panel-link-title-0-0 >> text:Design Tokens >> nth=0")).toMatchObject({
    fontSize: 14,
    fontWeight: 500,
    color: "#09090bff",
  });
  const title00 = app.layout("id:nm-panel-link-title-0-0")!;
  expect(title00.x).toBe(row00.x + 10 + 16 + 10);
  const badge00 = app.layout("id:nm-panel-link-badge-0-0")!;
  expect(badge00.x).toBe(title00.x + title00.width + 6);
  expect(badge00).toMatchObject({ width: 28, height: 22 });
  expect(app.viewStyle("id:nm-panel-link-badge-0-0")).toMatchObject({
    backgroundColor: "#fafafaff",
    cornerRadii: [6, 6, 6, 6],
    borderWidths: [1, 1, 1, 1],
    borderColors: ["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"],
  });
  expect(app.spanStyle("id:nm-panel-link-badge-0-0 >> text:v2 >> nth=0")).toMatchObject({
    fontSize: 12,
    fontWeight: 500,
    color: "#4c4c52ff",
  });
  expect(
    app.spanStyle(
      "id:nm-panel-link-desc-0-0 >> text:Color, type and motion tokens >> nth=0"
    )
  ).toMatchObject({ fontSize: 14, fontWeight: 400, color: "#4c4c52ff", lineHeight: 22.75 });
  expect(app.layout("id:nm-panel-link-desc-0-1")).toBeNull();
  expect(app.layout("id:nm-panel-link-badge-0-1")).toBeNull();

  // Switching to the second trigger closes the first panel and opens the 280pt single-column panel.
  await app.hover("id:nm-trigger-1");
  await app.waitFor("id:nm-panel-1", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  expect(openEntries(app)).toContain("nm:resources:true:hover");
  expect(app.accessibility("id:nm-trigger-0")!.expanded).toBe(false);
  expect(app.accessibility("id:nm-trigger-1")!.expanded).toBe(true);
  expect(app.spanStyle("id:nm-label-0 >> text:Styles >> nth=0")!.color).toBe("#323236ff");
  const trig1 = app.layout("id:nm-trigger-1")!;
  expect(app.layout("id:nm-hover")).toMatchObject({
    x: trig1.x,
    y: trig1.y,
    width: trig1.width,
    height: trig1.height,
  });
  const panel1 = app.layout("id:nm-panel-1")!;
  expect(panel1.width).toBe(296);
  expect(app.layout("id:nm-panel-grid-1")!.width).toBe(280);
  expect(app.layout("id:nm-panel-item-1-0")!.width).toBe(280);
  expect(app.layout("id:nm-panel-item-1-1")!.y).toBeGreaterThan(
    app.layout("id:nm-panel-item-1-0")!.y
  );
  expect(app.accessibility("id:nm-panel-link-1-0")!.role).toBe("link");
  expect(app.accessibility("id:nm-panel-link-1-1")!.role).toBe("button");
  expect(app.texts("id:nm-panel-link-title-1-0")).toEqual(["Revisions API"]);
  expect(app.texts("id:nm-panel-link-badge-1-0")).toEqual(["API"]);
  expect(app.texts("id:nm-panel-link-desc-1-0")).toEqual(["/v1/docs/handbook-v3/revisions"]);
  expect(app.texts("id:nm-panel-link-title-1-1")).toEqual(["Q4 Release Notes"]);

  // Selecting a panel row runs onSelect, closes the panel with reason select and returns focus.
  await app.press("id:nm-panel-link-1-1");
  await app.waitUntil(() => !app.shows("id:nm-panel-1"), { timeout: 2000 });
  expect(pickEntries(app)).toContain("resources:1");
  expect(openEntries(app)).toContain("nm:resources:false:select");
  expect(app.accessibility("id:nm-trigger-1")!.expanded).toBe(false);

  // Custom content panel renders content as-is (236pt) and stays open after its own button.
  await app.hover("id:nm-trigger-4");
  await app.waitFor("id:nm-panel-4", { timeout: 3000 });
  expect(app.texts("id:nm-panel-4").join("|")).toContain("Custom content panel");
  expect(app.layout("id:nm-panel-4")!.width).toBe(236);
  expect(app.layout("id:nm-custom-action")).toMatchObject({ width: 220, height: 28 });
  await app.press("id:nm-custom-action");
  expect(pickEntries(app)).toContain("custom");
  expect(app.shows("id:nm-panel-4")).toBe(true);
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:nm-panel-4"), { timeout: 3000 });
  expect(openEntries(app)).toContain("nm:custom:false:hover");

  // Plain button item runs its action without opening a panel or reporting open changes.
  const beforePlain = openEntries(app).length;
  await app.press("id:nm-link-3");
  expect(pickEntries(app)).toContain("changelog");
  expect(openEntries(app).length).toBe(beforePlain);

  // Controlled openItemId: external open, hover switch through onOpenChange, close on leave and toggle.
  await app.press("id:nm-ctrl-open");
  await app.waitFor("id:nm-ctrl-panel-0", { timeout: 3000 });
  expect(ctrlEntries(app)).toContain("set:alpha");
  expect(app.accessibility("id:nm-ctrl-trigger-0")!.expanded).toBe(true);
  await app.hover("id:nm-ctrl-trigger-1");
  await app.waitFor("id:nm-ctrl-panel-1", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:nm-ctrl-panel-0"), { timeout: 2000 });
  expect(ctrlEntries(app)).toContain("ctrl:beta:true:hover");
  expect(app.accessibility("id:nm-ctrl-trigger-1")!.expanded).toBe(true);
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:nm-ctrl-panel-1"), { timeout: 3000 });
  expect(ctrlEntries(app)).toContain("ctrl:beta:false:hover");
  await app.press("id:nm-ctrl-open");
  await app.waitFor("id:nm-ctrl-panel-0", { timeout: 3000 });
  await app.press("id:nm-ctrl-trigger-0");
  await app.waitUntil(() => !app.shows("id:nm-ctrl-panel-0"), { timeout: 2000 });
  expect(ctrlEntries(app)).toContain("ctrl:alpha:false:triggerPress");
  expect(app.accessibility("id:nm-ctrl-trigger-0")!.expanded).toBe(false);
});

test("ToneNavigationMenu follows the dark palette and reduced motion", async () => {
  const app = await boot("dark", true);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-top-panel-0"), { timeout: 2000 });
  await app.hover("id:nm-trigger-0");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  await app.wait(160);
  expect(app.viewStyle("id:nm-hover")).toMatchObject({
    backgroundColor: "#ffffff11",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.viewStyle("id:nm-trigger-0")).toMatchObject({
    backgroundColor: "#ffffff1a",
    cornerRadii: [10, 10, 10, 10],
  });
  expect(app.spanStyle("id:nm-label-0 >> text:Styles >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:nm-panel-link-title-0-0 >> text:Design Tokens >> nth=0")!.color).toBe(
    "#fafafaff"
  );
  expect(
    app.spanStyle(
      "id:nm-panel-link-desc-0-0 >> text:Color, type and motion tokens >> nth=0"
    )!.color
  ).toBe("#b4b4baff");
  expect(app.viewStyle("id:nm-panel-link-badge-0-0")).toMatchObject({
    backgroundColor: "#121213ff",
    borderColors: ["#262629ff", "#262629ff", "#262629ff", "#262629ff"],
    cornerRadii: [6, 6, 6, 6],
  });
  expect(app.spanStyle("id:nm-panel-link-badge-0-0 >> text:v2 >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.layout("id:nm-panel-0")!.width).toBe(476);
  await app.hover("id:root-title");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  expect(app.viewStyle("id:nm-trigger-0")!.backgroundColor ?? "transparent").toBe("transparent");
});

test("ToneNavigationMenu keyboard navigation opens panels, moves through links and restores focus", async () => {
  const app = await boot();
  expect(openEntries(app)).toEqual([]);

  // Escape closes the default-open zh panel and returns focus to its trigger; Tab walks to the main list.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-top-panel-0"), { timeout: 2000 });
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  await app.keyboard.press("enter");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  expect(openEntries(app)).toContain("nm:system:true:triggerPress");
  expect(app.accessibility("id:nm-trigger-0")!.expanded).toBe(true);

  // Escape closes with cancel and refocuses the trigger; Enter reopens it.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  expect(openEntries(app)).toContain("nm:system:false:cancel");
  await app.keyboard.press("enter");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  expect(openEntries(app).filter((e) => e === "nm:system:true:triggerPress").length).toBe(2);

  // ArrowRight moves to the next trigger; Enter opens it. ArrowDown enters its first link.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  await app.keyboard.press("right");
  await app.keyboard.press("enter");
  await app.waitFor("id:nm-panel-1", { timeout: 3000 });
  expect(openEntries(app)).toContain("nm:resources:true:triggerPress");
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("down");
  await app.wait(40);
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:nm-panel-1"), { timeout: 2000 });
  expect(pickEntries(app)).toContain("resources:1");
  expect(openEntries(app)).toContain("nm:resources:false:select");

  // Focus returned to the trigger: Enter reopens, ArrowDown focuses the first link, End the last.
  await app.keyboard.press("enter");
  await app.waitFor("id:nm-panel-1", { timeout: 3000 });
  await app.keyboard.press("down");
  await app.wait(80);
  await app.keyboard.press("end");
  await app.wait(40);
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:nm-panel-1"), { timeout: 2000 });
  expect(pickEntries(app).filter((e) => e === "resources:1").length).toBe(2);

  // ArrowUp opens a closed panel and puts focus on its last link.
  await app.keyboard.press("left");
  await app.keyboard.press("up");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  expect(openEntries(app)).toContain("nm:system:true:focus");
  await app.wait(80);
  await app.keyboard.press("enter");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  expect(pickEntries(app)).toContain("system:3");

  // Escape from a focused panel link closes the panel and returns focus to its trigger.
  await app.keyboard.press("down");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  await app.wait(80);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  await app.wait(30);
  await app.keyboard.press("enter");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  expect(openEntries(app)).toContain("nm:system:false:cancel");

  // Home moves focus to the first trigger; Enter opens its panel; Tab closes the open panel.
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  await app.keyboard.press("right");
  await app.wait(40);
  await app.keyboard.press("home");
  await app.keyboard.press("enter");
  await app.waitFor("id:nm-panel-0", { timeout: 3000 });
  expect(openEntries(app)).toContain("nm:system:true:triggerPress");
  await app.keyboard.press("tab");
  await app.waitUntil(() => !app.shows("id:nm-panel-0"), { timeout: 2000 });
  expect(app.accessibility("id:nm-trigger-0")!.expanded).toBe(false);
});
