import { expect, open, test } from "nsh/test";
import {
  APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT,
  APP_SHELL_HEADER_MIN_HEIGHT,
  APP_SHELL_INSPECTOR_WIDTH,
  APP_SHELL_MAX_WIDTHS,
  APP_SHELL_MOBILE_BREAKPOINT,
  APP_SHELL_SIDEBAR_COLLAPSED_WIDTH,
  APP_SHELL_SIDEBAR_WIDTH,
  appShellLook,
  resolveAppShellLabels,
  resolveAppShellMaxWidth,
  resolveAppShellSidebarWidth,
  shouldUseAppShellMobile,
  shouldUseAppShellSheetInspector,
} from "nsh-tone";
import { toneColor } from "../../packages/tone/src/looks/common";

const rec = (v: unknown): Record<string, unknown> => v as Record<string, unknown>;

test("ToneAppShell look helpers: constants, breakpoints, widths, labels and styles", () => {
  expect(APP_SHELL_SIDEBAR_WIDTH).toBe(240);
  expect(APP_SHELL_SIDEBAR_COLLAPSED_WIDTH).toBe(64);
  expect(APP_SHELL_INSPECTOR_WIDTH).toBe(300);
  expect(APP_SHELL_MOBILE_BREAKPOINT).toBe(768);
  expect(APP_SHELL_COMPACT_INSPECTOR_BREAKPOINT).toBe(1024);
  expect(APP_SHELL_HEADER_MIN_HEIGHT).toBe(48);
  expect(APP_SHELL_MAX_WIDTHS).toEqual({ sm: 640, md: 768, lg: 1024, xl: 1280 });

  // Widths and breakpoints.
  expect(resolveAppShellSidebarWidth(undefined, false)).toBe(240);
  expect(resolveAppShellSidebarWidth(280, false)).toBe(280);
  expect(resolveAppShellSidebarWidth(280, true)).toBe(64);
  expect(resolveAppShellSidebarWidth(0, false)).toBe(240);
  expect(resolveAppShellMaxWidth("sm")).toBe(640);
  expect(resolveAppShellMaxWidth("md")).toBe(768);
  expect(resolveAppShellMaxWidth("lg")).toBe(1024);
  expect(resolveAppShellMaxWidth("xl")).toBe(1280);
  expect(resolveAppShellMaxWidth("full")).toBeUndefined();
  expect(resolveAppShellMaxWidth(undefined)).toBe(1280);
  expect(shouldUseAppShellMobile(undefined, 767)).toBe(true);
  expect(shouldUseAppShellMobile(undefined, 768)).toBe(false);
  expect(shouldUseAppShellMobile(true, 1400)).toBe(true);
  expect(shouldUseAppShellMobile(false, 500)).toBe(false);
  expect(shouldUseAppShellSheetInspector(undefined, 1023)).toBe(true);
  expect(shouldUseAppShellSheetInspector(undefined, 1024)).toBe(false);
  expect(shouldUseAppShellSheetInspector(true, 1400)).toBe(true);

  // zh / en labels.
  expect(resolveAppShellLabels("en")).toMatchObject({
    openMenu: "Open navigation menu",
    openInspector: "Open inspector panel",
    closeInspector: "Close inspector",
    inspector: "Inspector",
    back: "Back",
  });
  expect(resolveAppShellLabels("zh-CN")).toMatchObject({
    openMenu: "打开导航菜单",
    openInspector: "打开检查器面板",
    closeInspector: "关闭检查器",
    inspector: "检查器",
    back: "返回",
  });

  // Look styles.
  const look = appShellLook();
  expect(rec(look.rootStyle)).toMatchObject({
    flexDirection: "row",
    flex: 1,
    width: "100%",
    minWidth: 0,
    overflow: "hidden",
    backgroundColor: toneColor("tone-bg"),
  });
  expect(rec(look.sidebarStyle)).toMatchObject({
    width: 240,
    flexShrink: 0,
    flexDirection: "column",
    backgroundColor: toneColor("tone-bg-surface"),
    borderEndWidth: 1,
    borderEndColor: toneColor("tone-rail"),
  });
  expect(rec(appShellLook({ sidebarCollapsed: true }).sidebarStyle).width).toBe(64);
  expect(rec(appShellLook({ sidebarWidth: 280 }).sidebarStyle).width).toBe(280);
  expect(rec(look.headerBarStyle(false))).toMatchObject({
    minHeight: 48,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: toneColor("tone-border-subtle"),
    backgroundColor: toneColor("tone-bg"),
  });
  expect(rec(look.mainStyle)).toMatchObject({
    flex: 1,
    width: "100%",
    alignSelf: "center",
    maxWidth: 1280,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  });
  const full = rec(appShellLook({ maxWidth: "full", padded: false }).mainStyle);
  expect(full.maxWidth).toBeUndefined();
  expect(full.paddingHorizontal).toBeUndefined();
  expect(rec(appShellLook({ maxWidth: "lg" }).mainStyle).maxWidth).toBe(1024);
  expect(rec(look.inspectorStyle(true))).toMatchObject({
    width: 300,
    flexShrink: 0,
    borderStartWidth: 1,
    borderStartColor: toneColor("tone-border"),
    backgroundColor: toneColor("tone-bg-surface"),
  });
  expect(rec(look.inspectorStyle(false))).toMatchObject({ width: 0, borderStartWidth: 0 });
  expect(rec(look.iconButtonStyle)).toMatchObject({
    width: 44,
    height: 44,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  });
  expect(rec(look.mobileHeaderStyle)).toMatchObject({
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
  });
  expect(rec(look.mobileTitleStyle)).toMatchObject({
    fontSize: 15,
    fontWeight: 600,
    color: toneColor("tone-ink"),
  });
  expect(rec(look.inspectorTitleStyle)).toMatchObject({
    fontSize: 14,
    fontWeight: 600,
    color: toneColor("tone-ink"),
  });
  expect(rec(look.mobileSubtitleStyle).color).toBe(toneColor("tone-ink-muted"));
});

test("ToneAppShell desktop: sidebar, header, main well, inspector open and close", async () => {
  const app = await open("./entries/app-shell.tsx", {
    colorScheme: "light",
    width: 1300,
    height: 1900,
    platform: "linux",
  });
  await app.waitFor("text:App shell fixtures", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of ["Tone", "Overview", "Main content", "Details", "Inspector body", "v1.3"]) {
    expect(texts).toContain(s);
  }

  // Desktop shell geometry: 1200 wide, sidebar 240, inspector 300, main column 660.
  const shell = app.layout("id:as-desk")!;
  expect(shell.width).toBe(1200);
  expect(shell.height).toBe(520);
  expect(app.layout("id:as-desk-sidebar")!.width).toBe(240);
  expect(app.layout("id:as-desk-sidebar")!.height).toBe(520);
  expect(app.layout("id:as-desk-inspector")!.width).toBe(300);
  expect(app.layout("id:as-desk-main-column")!.width).toBe(660);
  expect(app.layout("id:as-desk-header")!.height).toBe(48);
  expect(app.layout("id:as-desk-main")!.width).toBe(660);
  expect(app.layout("id:as-desk-main")!.x).toBe(252);
  // Main well padded by 24pt.
  const main = app.layout("id:as-desk-main")!;
  const mainText = app.layout("id:as-desk-main-text")!;
  expect(mainText.x - main.x).toBe(24);
  expect(mainText.y - main.y).toBeGreaterThanOrEqual(24);

  // Light tokens.
  expect(app.viewStyle("id:as-desk")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.viewStyle("id:as-desk-sidebar")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:as-desk-sidebar")!.borderColors).toContain("#09090b11");
  expect(app.viewStyle("id:as-desk-inspector")!.backgroundColor).toBe("#ffffffff");
  expect(app.viewStyle("id:as-desk-header")!.backgroundColor).toBe("#f4f4f5ff");
  expect(app.spanStyle("text:Main content").color).toBe("#09090bff");

  // Inspector header title and close button closes (width 0).
  expect(app.texts("id:as-desk-inspector-title")).toEqual(["Details"]);
  expect(app.accessibility("id:as-desk-inspector-close")!.label).toBe("Close inspector");
  expect(app.accessibility("id:as-desk-inspector-close")!.role).toBe("button");
  await app.press("id:as-desk-inspector-close");
  await app.waitUntil(() => app.texts("id:as-log")[0] === "log:inspector-closed", { timeout: 3000 });
  await app.waitUntil(() => (app.layout("id:as-desk-inspector")?.width ?? 0) === 0, { timeout: 3000 });
  expect(app.layout("id:as-desk-main-column")!.width).toBe(960);
  await app.press("id:as-reopen");
  await app.waitUntil(() => app.layout("id:as-desk-inspector")?.width === 300, { timeout: 3000 });

  // Action button inside main content works.
  await app.press("id:as-desk-action");
  await app.waitUntil(() => app.texts("id:as-log")[0] === "log:run", { timeout: 3000 });

  // Collapsed sidebar is 64pt wide.
  expect(app.layout("id:as-collapsed-sidebar")!.width).toBe(64);
});

test("ToneAppShell mobile: header, sidebar sheet, inspector sheet, tab bar and back", async () => {
  const app = await open("./entries/app-shell.tsx", {
    colorScheme: "light",
    width: 1300,
    height: 1900,
    platform: "linux",
  });
  await app.waitFor("text:App shell fixtures", { timeout: 3000 });

  // Mobile shell has no desktop sidebar; header has menu, title/subtitle, inspector trigger.
  expect(app.shows("id:as-mob-sidebar")).toBe(false);
  expect(app.texts("id:as-mob-mobile-title")).toEqual(["Dashboard"]);
  expect(app.texts("id:as-mob-mobile-subtitle")).toEqual(["Today"]);
  expect(app.accessibility("id:as-mob-menu")!.label).toBe("Open navigation menu");
  expect(app.accessibility("id:as-mob-menu")!.role).toBe("button");
  expect(app.layout("id:as-mob-menu")!.width).toBe(44);
  expect(app.layout("id:as-mob-menu")!.height).toBe(44);
  expect(app.accessibility("id:as-mob-inspector-trigger")!.label).toBe("Inspector");
  expect(app.layout("id:as-mob-inspector-trigger")!.width).toBe(44);
  expect(app.texts("id:as-mob-main-text")).toEqual(["Mobile main content"]);

  // Menu opens the left sidebar sheet with header, nav and footer.
  await app.press("id:as-mob-menu");
  await app.waitFor("role:dialog[Navigation]", { timeout: 3000 });
  for (const s of ["Nav header", "Inbox", "Footer"]) {
    expect(app.texts().join("|")).toContain(s);
  }
  const sheetBox = app.layout("id:as-mob-sidebar-sheet-content")!;
  expect(sheetBox.x).toBeLessThan(60);
  await app.press("id:as-mob-sidebar-sheet-close");
  await app.waitUntil(() => !app.shows("role:dialog[Navigation]"));

  // Inspector trigger opens the right inspector sheet and close reports.
  await app.press("id:as-mob-inspector-trigger");
  await app.waitFor("role:dialog[Inspector]", { timeout: 3000 });
  expect(app.texts().join("|")).toContain("Mobile inspector body");
  const inspSheet = app.layout("id:as-mob-inspector-sheet-content")!;
  expect(inspSheet.x + inspSheet.width).toBeGreaterThan(360);
  await app.press("id:as-mob-inspector-sheet-close");
  await app.waitUntil(() => !app.shows("role:dialog[Inspector]"));
  await app.waitUntil(() => app.texts("id:as-log")[0] === "log:mobile-inspector-closed", { timeout: 3000 });

  // Bottom tab bar: present, selects a tab and logs.
  expect(app.shows("id:as-mob-tabs")).toBe(true);
  expect(app.texts("id:as-mob-tabs-tab-home-label")).toEqual(["Home"]);
  await app.press("id:as-mob-tabs-tab-search");
  await app.waitUntil(() => app.texts("id:as-tab")[0] === "tab:search", { timeout: 3000 });
  expect(app.texts("id:as-log")[0]).toBe("log:tab:search");

  // Mobile back header reports back; custom right slot renders.
  expect(app.accessibility("id:as-mob-back-back")!.label).toBe("Back");
  await app.press("id:as-mob-back-back");
  await app.waitUntil(() => app.texts("id:as-log")[0] === "log:back", { timeout: 3000 });
  expect(app.texts("id:as-mob-right-slot")).toEqual(["More"]);
});

test("ToneAppShell follows dark scheme", async () => {
  const app = await open("./entries/app-shell.tsx", {
    colorScheme: "dark",
    width: 1300,
    height: 1900,
    platform: "linux",
  });
  await app.waitFor("text:App shell fixtures", { timeout: 3000 });
  expect(app.viewStyle("id:as-desk")!.backgroundColor).toBe("#0a0a0bff");
  expect(app.viewStyle("id:as-desk-sidebar")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:as-desk-inspector")!.backgroundColor).toBe("#171719ff");
  expect(app.spanStyle("text:Main content").color).toBe("#fafafaff");
  expect(app.viewStyle("id:as-desk-header")!.borderColors).toContain("#ffffff0f");
  await app.press("id:as-scheme");
  await app.waitUntil(() => app.viewStyle("id:as-desk")!.backgroundColor === "#f4f4f5ff", { timeout: 3000 });
  expect(app.viewStyle("id:as-desk-sidebar")!.backgroundColor).toBe("#ffffffff");
  expect(app.spanStyle("text:Main content").color).toBe("#09090bff");
});
