import { expect, open, test } from "nsh/test";
import {
  TITLEBAR_BORDER_BOTTOM,
  TITLEBAR_CLOSE_ICON_SIZE,
  TITLEBAR_CONTROLS_MARGIN_START,
  TITLEBAR_CONTROLS_PAD_START,
  TITLEBAR_CONTROL_HEIGHT,
  TITLEBAR_CONTROL_WIDTH,
  TITLEBAR_DEFAULT_SHORTCUT,
  TITLEBAR_DOT_BORDER,
  TITLEBAR_DOT_GAP,
  TITLEBAR_DOT_PAD_START,
  TITLEBAR_DOT_SIZE,
  TITLEBAR_FONT_SIZE,
  TITLEBAR_GAP,
  TITLEBAR_HEIGHT,
  TITLEBAR_LEFT_GAP,
  TITLEBAR_LEFT_NODE_GAP,
  TITLEBAR_MAXIMIZE_ICON_SIZE,
  TITLEBAR_MINIMIZE_ICON_SIZE,
  TITLEBAR_PAD_X,
  TITLEBAR_RIGHT_GAP,
  TITLEBAR_SEARCH_HEIGHT,
  TITLEBAR_SEARCH_ICON_SIZE,
  TITLEBAR_SEARCH_INNER_GAP,
  TITLEBAR_SEARCH_MAX_WIDTH,
  TITLEBAR_SEARCH_MIN_WIDTH,
  TITLEBAR_SEARCH_PAD_X,
  TITLEBAR_SM_BREAKPOINT,
  TITLEBAR_TITLE_GAP,
  TITLEBAR_TITLE_WEIGHT,
  TITLEBAR_TRAFFIC_LIGHTS_WIDTH,
  TITLEBAR_TRANSITION_MS,
  TITLEBAR_UNFOCUSED_OPACITY,
  desktopTitlebarLook,
  focusRing,
  resolveDesktopTitlebarLabels,
  resolveTitlebarPlatform,
  titlebarDotColor,
  titlebarFocusOpacity,
  titlebarShowsWide,
  toneColor,
} from "nsh-tone";

const rec = (v: unknown): Record<string, any> => v as Record<string, any>;
const b = (l: unknown): [number, number, number, number] => {
  const r = l as { x: number; y: number; width: number; height: number };
  return [r.x, r.y, r.width, r.height];
};

test("desktop-titlebar foundation: constants, resolvers, dot colours and look styles", () => {
  expect(TITLEBAR_HEIGHT).toBe(38);
  expect(TITLEBAR_TRAFFIC_LIGHTS_WIDTH).toBe(78);
  expect(TITLEBAR_DOT_SIZE).toBe(12);
  expect(TITLEBAR_DOT_GAP).toBe(8);
  expect(TITLEBAR_DOT_PAD_START).toBe(4);
  expect(TITLEBAR_DOT_BORDER).toBe(1);
  expect(TITLEBAR_PAD_X).toBe(12);
  expect(TITLEBAR_GAP).toBe(12);
  expect(TITLEBAR_BORDER_BOTTOM).toBe(1);
  expect(TITLEBAR_LEFT_GAP).toBe(8);
  expect(TITLEBAR_LEFT_NODE_GAP).toBe(4);
  expect(TITLEBAR_TITLE_GAP).toBe(8);
  expect(TITLEBAR_RIGHT_GAP).toBe(6);
  expect(TITLEBAR_CONTROLS_MARGIN_START).toBe(4);
  expect(TITLEBAR_CONTROLS_PAD_START).toBe(6);
  expect(TITLEBAR_CONTROL_HEIGHT).toBe(24);
  expect(TITLEBAR_CONTROL_WIDTH).toBe(28);
  expect(TITLEBAR_MINIMIZE_ICON_SIZE).toBe(12);
  expect(TITLEBAR_MAXIMIZE_ICON_SIZE).toBe(10);
  expect(TITLEBAR_CLOSE_ICON_SIZE).toBe(12);
  expect(TITLEBAR_SEARCH_HEIGHT).toBe(26);
  expect(TITLEBAR_SEARCH_MAX_WIDTH).toBe(300);
  expect(TITLEBAR_SEARCH_MIN_WIDTH).toBe(120);
  expect(TITLEBAR_SEARCH_PAD_X).toBe(12);
  expect(TITLEBAR_SEARCH_INNER_GAP).toBe(6);
  expect(TITLEBAR_SEARCH_ICON_SIZE).toBe(12);
  expect(TITLEBAR_FONT_SIZE).toBe(13);
  expect(TITLEBAR_TITLE_WEIGHT).toBe(600);
  expect(TITLEBAR_UNFOCUSED_OPACITY).toBe(0.75);
  expect(TITLEBAR_SM_BREAKPOINT).toBe(640);
  expect(TITLEBAR_TRANSITION_MS).toBe(160);
  expect(TITLEBAR_DEFAULT_SHORTCUT).toBe("⌘K");

  // Platform resolution.
  expect(resolveTitlebarPlatform(undefined)).toBe("macos");
  expect(resolveTitlebarPlatform("macos")).toBe("macos");
  expect(resolveTitlebarPlatform("windows")).toBe("windows");
  expect(resolveTitlebarPlatform("none")).toBe("none");
  expect(resolveTitlebarPlatform("linux")).toBe("macos");

  // Labels.
  expect(resolveDesktopTitlebarLabels("en")).toEqual({ minimize: "Minimize", maximize: "Maximize", close: "Close" });
  expect(resolveDesktopTitlebarLabels(undefined)).toEqual(resolveDesktopTitlebarLabels("en"));
  expect(resolveDesktopTitlebarLabels("zh-CN")).toEqual({ minimize: "最小化", maximize: "最大化", close: "关闭" });
  expect(resolveDesktopTitlebarLabels("zh")).toEqual(resolveDesktopTitlebarLabels("zh-CN"));

  // Focus opacity, breakpoint, dot colours.
  expect(titlebarFocusOpacity(true)).toBe(1);
  expect(titlebarFocusOpacity(false)).toBe(0.75);
  expect(titlebarShowsWide(640)).toBe(true);
  expect(titlebarShowsWide(639.9)).toBe(false);
  expect(titlebarShowsWide(900)).toBe(true);
  expect(titlebarShowsWide(undefined)).toBe(false);
  expect(titlebarShowsWide(null)).toBe(false);
  expect(titlebarShowsWide(Number.NaN)).toBe(false);
  expect(titlebarDotColor(0, true)).toBe(toneColor("tone-danger"));
  expect(titlebarDotColor(1, true)).toBe(toneColor("tone-warning"));
  expect(titlebarDotColor(2, true)).toBe(toneColor("tone-success"));
  expect(titlebarDotColor(0, false)).toBe(toneColor("tone-bg-muted"));
  expect(titlebarDotColor(2, false)).toBe(toneColor("tone-bg-muted"));

  // Look: defaults (macOS, native spacer, focused, no viewport width → narrow).
  const look = desktopTitlebarLook();
  expect(look.platform).toBe("macos");
  expect(look.nativeTrafficLights).toBe(true);
  expect(look.focused).toBe(true);
  expect(look.wide).toBe(false);
  expect(look.height).toBe(38);
  expect(look.labels).toEqual({ minimize: "Minimize", maximize: "Maximize", close: "Close" });
  expect(look.showSubtitle).toBe(false);
  expect(look.showShortcut).toBe(false);
  const bar = rec(look.barStyle);
  expect(bar).toMatchObject({
    width: "100%",
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    overflow: "hidden",
    userSelect: "none",
    opacity: 1,
  });
  expect(bar.backgroundColor).toBe(toneColor("tone-bg"));
  expect(bar.borderBottomColor).toBe(toneColor("tone-rail"));
  expect(bar.boxShadow).toBeTruthy();
  expect(rec(look.leftClusterStyle)).toEqual({ flexDirection: "row", alignItems: "center", gap: 8, minWidth: 0, flexShrink: 1 });
  expect(rec(look.nativeLightsStyle)).toEqual({ width: 78, height: 38, alignSelf: "stretch", flexShrink: 0 });
  expect(rec(look.simulatedLightsStyle)).toEqual({
    width: 78,
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingStart: 4,
  });
  const dot = rec(look.dotStyle(0));
  expect(dot).toMatchObject({
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: toneColor("tone-danger"),
  });
  expect(dot.borderColor).toBe(toneColor("tone-border"));
  expect(rec(look.dotStyle(1)).backgroundColor).toBe(toneColor("tone-warning"));
  expect(rec(look.dotStyle(2)).backgroundColor).toBe(toneColor("tone-success"));
  expect(rec(look.leftNodeStyle)).toEqual({ flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 4 });
  expect(rec(look.titleBlockStyle)).toEqual({ flexDirection: "row", alignItems: "baseline", gap: 8, minWidth: 0, flexShrink: 1 });
  expect(rec(look.titleStyle)).toMatchObject({ fontSize: 13, fontWeight: 600, numberOfLines: 1, textOverflow: "ellipsis" });
  expect(rec(look.titleStyle).color).toBe(toneColor("tone-ink"));
  expect(rec(look.subtitleStyle)).toMatchObject({ fontSize: 13, fontWeight: 400, numberOfLines: 1, textOverflow: "ellipsis" });
  expect(rec(look.subtitleStyle).color).toBe(toneColor("tone-ink-muted"));
  const search = rec(look.searchStyle);
  expect(search).toMatchObject({
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 120,
    maxWidth: 300,
    height: 26,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderCurve: "continuous",
    borderWidth: 1,
    transitionProperty: "background-color, border-color, color",
    transitionDuration: 160,
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  });
  expect(search.borderColor).toBe(toneColor("tone-border"));
  expect(search.backgroundColor).toBe(toneColor("tone-bg-subtle"));
  expect(rec(look.searchHoverStyle).borderColor).toBe(toneColor("tone-border-hover"));
  expect(rec(look.searchTextStyle(false)).color).toBe(toneColor("tone-ink-muted"));
  expect(rec(look.searchTextStyle(false)).fontSize).toBe(13);
  expect(rec(look.searchTextStyle(true)).color).toBe(toneColor("tone-ink"));
  expect(rec(look.searchLeadingStyle)).toEqual({ flexDirection: "row", alignItems: "center", gap: 6, minWidth: 0, flexShrink: 1 });
  expect(look.searchIconTint).toBe(toneColor("tone-ink-faint"));
  expect(rec(look.searchShortcutStyle)).toEqual({ flexShrink: 0 });
  expect(rec(look.rightClusterStyle)).toEqual({ flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 6 });
  expect(rec(look.controlsGroupStyle)).toEqual({
    marginStart: 4,
    paddingStart: 6,
    borderStartWidth: 1,
    borderStartColor: toneColor("tone-border-subtle"),
    flexDirection: "row",
    alignItems: "center",
  });
  const ctrl = rec(look.controlStyle);
  expect(ctrl).toMatchObject({
    width: 28,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    borderCurve: "continuous",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: 160,
  });
  expect(rec(look.controlHoverStyle(false)).backgroundColor).toBe(toneColor("tone-bg-hover"));
  expect(rec(look.controlHoverStyle(true)).backgroundColor).toBe(toneColor("tone-danger-solid"));
  expect(look.controlTint(false, false)).toBe(toneColor("tone-ink-muted"));
  expect(look.controlTint(true, false)).toBe(toneColor("tone-ink-muted"));
  expect(look.controlTint(false, true)).toBe(toneColor("tone-ink"));
  expect(look.controlTint(true, true)).toBe(toneColor("tone-ink-on-danger"));
  expect(rec(look.controlFocusStyle).boxShadow).toBe(focusRing());
  expect(rec(look.searchFocusStyle).boxShadow).toBe(focusRing());

  // Options: windows / unfocused / wide / zh / extra style last.
  const win = desktopTitlebarLook({ platform: "windows", focused: false, viewportWidth: 640, locale: "zh-CN", style: { borderRadius: 16 } });
  expect(win.platform).toBe("windows");
  expect(win.focused).toBe(false);
  expect(win.wide).toBe(true);
  expect(win.showSubtitle).toBe(true);
  expect(win.showShortcut).toBe(true);
  expect(win.labels.close).toBe("关闭");
  expect(rec(win.barStyle).opacity).toBe(0.75);
  expect(rec(win.barStyle).borderRadius).toBe(16);
  expect(rec(win.dotStyle(0)).backgroundColor).toBe(toneColor("tone-bg-muted"));
  const sim = desktopTitlebarLook({ nativeTrafficLights: false, platform: "none" });
  expect(sim.nativeTrafficLights).toBe(false);
  expect(sim.platform).toBe("none");
  expect(rec(look.barStyle).opacity).toBe(1);
});

test("desktop-titlebar static light: macOS, simulated dots, windows controls, none and bare layouts", async () => {
  const app = await open("./entries/desktop-titlebar.tsx", { colorScheme: "light", width: 1000, height: 1400, platform: "linux" });
  await app.waitFor("id:dt-root", { timeout: 3000 });
  await app.wait(300);

  // Main macOS bar (900-wide shell → 898 inner at x 1): 38pt tall, glass-bar chrome.
  expect(b(app.layout("id:dt-main"))).toEqual([1, 101, 898, 38]);
  const bar = app.viewStyle("id:dt-main")!;
  expect(bar.backgroundColor).toBe("#f4f4f5ff");
  expect(bar.borderWidths).toEqual([0, 0, 1, 0]);
  expect(bar.borderColors![2]).toBe("#09090b11");
  expect(bar.boxShadow).toHaveLength(1);
  expect(bar.opacity).toBe(1);
  // Left cluster: native 78pt spacer, then the Back button (55×28 at 99 = 13 + 78 + 8), then the title block (116 wide at 162).
  expect(b(app.layout("id:dt-main-traffic-lights"))).toEqual([13, 100, 78, 38]);
  expect(b(app.layout("id:dt-main-left"))).toEqual([99, 105, 55, 28]);
  expect(b(app.layout("id:dt-left-btn"))).toEqual([99, 105, 55, 28]);
  expect(b(app.layout("id:dt-main-title-block"))).toEqual([162, 111, 116, 16]);
  expect(app.texts("id:dt-main-title")).toEqual(["Tone Studio"]);
  expect(app.texts("id:dt-main-subtitle")).toEqual(["main"]);
  const title = app.spanStyle("id:dt-main-title >> text:Tone Studio");
  expect(title.color).toBe("#09090bff");
  expect(title.fontSize).toBe(13);
  expect(title.fontWeight).toBe(600);
  const subtitle = app.spanStyle("id:dt-main-subtitle >> text:main");
  expect(subtitle.color).toBe("#4c4c52ff");
  expect(subtitle.fontSize).toBe(13);
  expect(subtitle.fontWeight).toBe(400);
  // Centre search trigger: 300 wide (max) × 26 at (402,106), stretch between clusters.
  expect(b(app.layout("id:dt-main-search"))).toEqual([402, 106, 300, 26]);
  const search = app.viewStyle("id:dt-main-search")!;
  expect(search.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(search.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  expect(search.borderWidths).toEqual([1, 1, 1, 1]);
  expect(search.backgroundColor).toBe("#fafafaff");
  const searchText = app.spanStyle("id:dt-main-search >> text:Search files, components, commands...");
  expect(searchText.color).toBe("#4c4c52ff");
  expect(searchText.fontSize).toBe(13);
  // Shortcut chip: plain kbd (faint 12pt, no chrome), 14×15 at (675,107).
  expect(b(app.layout("id:dt-main-search-shortcut"))).toEqual([675, 107, 14, 15]);
  const shortcutStyle = app.viewStyle("id:dt-main-search-shortcut")!;
  expect(shortcutStyle.backgroundColor).toBeUndefined();
  expect(shortcutStyle.borderWidths).toBeUndefined();
  const shortcutText = app.spanStyle("id:dt-main-search-shortcut >> text:⌘K");
  expect(shortcutText.color).toBe("#5e5e65ff");
  expect(shortcutText.fontSize).toBe(12);
  expect(shortcutText.fontWeight).toBe(500);
  // Right cluster: Share button 62×28 at 825 (898 - 12 - 62).
  expect(b(app.layout("id:dt-main-right-cluster"))).toEqual([825, 105, 62, 28]);
  expect(b(app.layout("id:dt-right-btn"))).toEqual([825, 105, 62, 28]);
  expect(app.texts("id:dt-main").join("|")).toBe("BackTone StudiomainSearch files, components, commands...⌘KShare");

  // Simulated traffic lights (nativeTrafficLights=false, 640 shell → 638 inner): 78pt row, three 12pt dots 8pt apart from x 17 (13 + 4).
  expect(b(app.layout("id:dt-sim"))).toEqual([1, 219, 638, 38]);
  expect(b(app.layout("id:dt-sim-dots"))).toEqual([13, 231, 78, 12]);
  expect(b(app.layout("id:dt-sim-dot-close"))).toEqual([17, 231, 12, 12]);
  expect(b(app.layout("id:dt-sim-dot-minimize"))).toEqual([37, 231, 12, 12]);
  expect(b(app.layout("id:dt-sim-dot-zoom"))).toEqual([57, 231, 12, 12]);
  for (const [id, color] of [
    ["dt-sim-dot-close", "#ce2d32ff"],
    ["dt-sim-dot-minimize", "#b87700ff"],
    ["dt-sim-dot-zoom", "#1a7e64ff"],
  ] as const) {
    const d = app.viewStyle(id)!;
    expect(d.backgroundColor).toBe(color);
    expect(d.cornerRadii).toEqual([6, 6, 6, 6]);
    expect(d.borderWidths).toEqual([1, 1, 1, 1]);
    expect(d.borderColors).toEqual(["#e8e8ebff", "#e8e8ebff", "#e8e8ebff", "#e8e8ebff"]);
  }
  // Simulated title block starts after the 78pt dots at 99 (13 + 78 + 8); search 300 wide; ⌘P shortcut.
  expect(b(app.layout("id:dt-sim-title-block"))).toEqual([99, 229, 116, 16]);
  expect(b(app.layout("id:dt-sim-search"))).toEqual([271, 224, 300, 26]);
  expect(b(app.layout("id:dt-sim-search-shortcut"))).toEqual([544, 225, 14, 15]);
  expect(app.texts("id:dt-sim-search-shortcut")).toEqual(["⌘P"]);
  // Simulated dots are hidden from accessibility; the bar is a toolbar named by its texts.
  expect(app.accessibility("id:dt-sim-dots")).toBeNull();
  expect(app.accessibility("id:dt-main-traffic-lights")).toBeNull();
  expect(app.accessibility("id:dt-main")).toMatchObject({
    role: "toolbar",
    disabled: false,
  });
  expect(app.accessibility("id:dt-main")!.name).toContain("Tone Studio");
  expect(app.accessibility("id:dt-main")!.children.map((c) => `${c.role}:${c.label}`)).toEqual([
    "button:Back",
    "button:Search files, components, commands...",
    "button:Share",
  ]);

  // Windows bar: controls group 91×24 at (536,323) after a 1pt start rule (4pt margin + 6pt padding): three 28×24 buttons.
  expect(b(app.layout("id:dt-win"))).toEqual([1, 317, 638, 38]);
  expect(b(app.layout("id:dt-win-controls"))).toEqual([536, 323, 91, 24]);
  expect(b(app.layout("id:dt-win-minimize"))).toEqual([543, 323, 28, 24]);
  expect(b(app.layout("id:dt-win-maximize"))).toEqual([571, 323, 28, 24]);
  expect(b(app.layout("id:dt-win-close"))).toEqual([599, 323, 28, 24]);
  const group = app.viewStyle("id:dt-win-controls")!;
  expect(group.borderWidths).toEqual([0, 0, 0, 1]);
  expect(group.borderColors![3]).toBe("#09090b0e");
  for (const id of ["dt-win-minimize", "dt-win-maximize", "dt-win-close"]) {
    expect(app.viewStyle(id)!.cornerRadii).toEqual([6, 6, 6, 6]);
    expect(app.viewStyle(id)!.borderWidths).toBeUndefined();
  }
  expect(b(app.layout("id:dt-win-maximize-icon"))).toEqual([580, 330, 10, 10]);
  expect(b(app.layout("id:dt-win-close-icon"))).toEqual([607, 329, 12, 12]);
  expect(app.accessibility("id:dt-win")!.children.map((c) => `${c.role}:${c.label}`)).toEqual([
    "button:Search files, components, commands...",
    "button:Minimize",
    "button:Maximize",
    "button:Close",
  ]);
  // The windows search trigger carries the wider Ctrl+K chip (40×15 at 428).
  expect(b(app.layout("id:dt-win-search-shortcut"))).toEqual([428, 323, 40, 15]);
  expect(app.texts("id:dt-win-search-shortcut")).toEqual(["Ctrl+K"]);
  // Windows search sits left of the controls: 300 wide at 181..481, controls at 536..627.
  expect(b(app.layout("id:dt-win-search"))).toEqual([181, 322, 300, 26]);

  // Platform none at 500pt: title only (no traffic lights, no dots, no controls); subtitle and shortcut hidden below 640; search 300 max; right node present.
  expect(b(app.layout("id:dt-none"))).toEqual([1, 415, 498, 38]);
  expect(b(app.layout("id:dt-none-title-block"))).toEqual([13, 425, 79, 16]);
  expect(app.layout("id:dt-none-subtitle")).toBeNull();
  expect(app.layout("id:dt-none-search-shortcut")).toBeNull();
  expect(app.layout("id:dt-none-controls")).toBeNull();
  expect(app.layout("id:dt-none-dots")).toBeNull();
  expect(app.layout("id:dt-none-traffic-lights")).toBeNull();
  expect(b(app.layout("id:dt-none-search-text"))).toEqual([140, 425, 265, 16]);
  expect(b(app.layout("id:dt-none-right-btn"))).toEqual([425, 419, 62, 28]);

  // Bare title-only bar at 480pt: no search button, no nodes.
  expect(b(app.layout("id:dt-bare"))).toEqual([1, 513, 478, 38]);
  expect(b(app.layout("id:dt-bare-title-block"))).toEqual([13, 523, 36, 16]);
  expect(app.layout("id:dt-bare-search")).toBeNull();
  expect(app.layout("id:dt-bare-right")).toBeNull();
});

test("desktop-titlebar interactions: search press and hover, nodes, window controls, focus dim, locale and toggles", async () => {
  const app = await open("./entries/desktop-titlebar.tsx", { colorScheme: "light", width: 1000, height: 1400, platform: "linux" });
  await app.waitFor("id:dt-root", { timeout: 3000 });
  await app.wait(300);
  const log = () => app.texts("id:dt-log")[0];

  // Search trigger hover: edge tone-border-hover #717176ff, copy ink; press logs.
  await app.hover("id:dt-main-search");
  await app.wait(250);
  expect(app.viewStyle("id:dt-main-search")!.borderColors).toEqual(["#717176ff", "#717176ff", "#717176ff", "#717176ff"]);
  expect(app.spanStyle("id:dt-main-search >> text:Search files, components, commands...").color).toBe("#09090bff");
  await app.press("id:dt-main-search");
  expect(log()).toBe("search");
  expect(app.accessibility("id:dt-main-search")).toMatchObject({ role: "button", label: "Search files, components, commands..." });
  // Left and right nodes.
  await app.press("id:dt-left-btn");
  await app.press("id:dt-right-btn");
  expect(log()).toBe("search|left|right");
  // Simulated-dots bar search.
  await app.press("id:dt-sim-search");
  expect(log()).toBe("search|left|right|sim-search");

  // Focus false: bar dims to 0.75, dots grey to p-muted #09090b0b; focus true restores.
  await app.press("id:dt-focus-toggle");
  await app.wait(100);
  expect(app.viewStyle("id:dt-main")!.opacity).toBeCloseTo(0.75, 2);
  expect(app.viewStyle("id:dt-sim")!.opacity).toBeCloseTo(0.75, 2);
  expect(app.viewStyle("id:dt-sim-dot-close")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:dt-sim-dot-minimize")!.backgroundColor).toBe("#09090b0b");
  expect(app.viewStyle("id:dt-sim-dot-zoom")!.backgroundColor).toBe("#09090b0b");
  await app.press("id:dt-focus-toggle");
  await app.wait(100);
  expect(app.viewStyle("id:dt-main")!.opacity).toBe(1);
  expect(app.viewStyle("id:dt-sim-dot-close")!.backgroundColor).toBe("#ce2d32ff");
  expect(app.viewStyle("id:dt-sim-dot-minimize")!.backgroundColor).toBe("#b87700ff");
  expect(app.viewStyle("id:dt-sim-dot-zoom")!.backgroundColor).toBe("#1a7e64ff");

  // Locale zh: window control names become 最小化 / 最大化 / 关闭.
  await app.press("id:dt-locale-toggle");
  await app.wait(100);
  expect(app.accessibility("id:dt-win")!.children.map((c) => c.label)).toEqual([
    "Search files, components, commands...",
    "最小化",
    "最大化",
    "关闭",
  ]);
  expect(app.accessibility("id:dt-win-close")!.label).toBe("关闭");
  await app.press("id:dt-locale-toggle");
  await app.wait(100);
  expect(app.accessibility("id:dt-win-close")!.label).toBe("Close");

  // Platform cycle on the main bar: macos → windows (controls appear, native spacer gone) → none (no lights, no controls).
  await app.press("id:dt-platform-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-traffic-lights")).toBeNull();
  expect(app.layout("id:dt-main-controls")).not.toBeNull();
  await app.press("id:dt-platform-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-controls")).toBeNull();
  expect(app.layout("id:dt-main-traffic-lights")).toBeNull();
  // Back to macOS for the native-lights toggle below.
  await app.press("id:dt-platform-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-traffic-lights")).not.toBeNull();

  // Windows controls press and hover states.
  await app.press("id:dt-win-minimize");
  await app.press("id:dt-win-maximize");
  await app.press("id:dt-win-close");
  expect(log()).toBe("search|left|right|sim-search|win-min|win-max|win-close");
  await app.hover("id:dt-win-close");
  await app.wait(250);
  expect(app.viewStyle("id:dt-win-close")!.backgroundColor).toBe("#ce2d32ff");
  await app.hover("id:dt-win-minimize");
  await app.wait(250);
  expect(app.viewStyle("id:dt-win-minimize")!.backgroundColor).toBe("#09090b0a");

  // Title toggle: removing title/subtitle drops the title block; restoring brings it back.
  await app.press("id:dt-title-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-title-block")).toBeNull();
  expect(app.texts("id:dt-main").join("|")).not.toContain("Tone Studio");
  await app.press("id:dt-title-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-title-block")).not.toBeNull();

  // Search toggle: removing the placeholder removes the search trigger; left cluster shrinks back.
  await app.press("id:dt-search-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-search")).toBeNull();
  // Without the search trigger, the left cluster grows to its natural width (Back 55... title) and the right node (Share) moves to the end.
  expect(app.layout("id:dt-right-btn")).not.toBeNull();
  await app.press("id:dt-search-toggle");
  await app.wait(100);
  expect(app.layout("id:dt-main-search")).not.toBeNull();
  expect(app.layout("id:dt-main-left-cluster")!.width).toBe(265);

  // Native lights toggle: the macos bar paints simulated dots instead of the spacer.
  await app.press("id:dt-native-toggle");
  await app.wait(150);
  expect(app.layout("id:dt-main-traffic-lights")).toBeNull();
  expect(app.layout("id:dt-main-dots")).not.toBeNull();
  expect(b(app.layout("id:dt-main-dot-close"))).toEqual([17, 113, 12, 12]);
  expect(b(app.layout("id:dt-main-left"))).toEqual([99, 105, 55, 28]);

  // Width toggle to 500: subtitle and shortcut hidden; the search keeps 120–300; bar 498 wide.
  await app.press("id:dt-width-toggle");
  await app.wait(100);
  expect(b(app.layout("id:dt-main"))).toEqual([1, 101, 498, 38]);
  expect(app.layout("id:dt-main-subtitle")).toBeNull();
  expect(app.layout("id:dt-main-search-shortcut")).toBeNull();
  // At 500pt the search keeps 120–300: the left cluster is 265 (dots 78 + Back 55 + title 116 + gaps), the Share node 62, gaps 24, padding 24 → the search gets the 160pt left over, between them.
  const narrowSearch = app.layout("id:dt-main-search")!;
  expect(narrowSearch.width).toBe(160);
  expect(narrowSearch.y).toBe(106);
}, 90000);

test("desktop-titlebar dark scheme tokens: bar, search, dots, controls and titles", async () => {
  const app = await open("./entries/desktop-titlebar.tsx", { colorScheme: "dark", width: 1000, height: 1400, platform: "linux" });
  await app.waitFor("id:dt-root", { timeout: 3000 });
  await app.wait(300);
  // Bar: tone-bg #0a0a0b, 1pt tone-rail bottom rule rgba(255,255,255,0.08) #ffffff14, bar shadow, ink title #fafafaff.
  const bar = app.viewStyle("id:dt-main")!;
  expect(bar.backgroundColor).toBe("#0a0a0bff");
  expect(bar.borderWidths).toEqual([0, 0, 1, 0]);
  expect(bar.borderColors![2]).toBe("#ffffff14");
  expect(bar.boxShadow).toHaveLength(1);
  expect(app.spanStyle("id:dt-main-title >> text:Tone Studio").color).toBe("#fafafaff");
  expect(app.spanStyle("id:dt-main-subtitle >> text:main").color).toBe("#b4b4baff");
  // Search: subtle fill #121213, tone-border #262629 edge, muted copy #b4b4ba, faint icon/shortcut #94949b.
  const search = app.viewStyle("id:dt-main-search")!;
  expect(search.backgroundColor).toBe("#121213ff");
  expect(search.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  expect(app.spanStyle("id:dt-main-search >> text:Search files, components, commands...").color).toBe("#b4b4baff");
  expect(app.spanStyle("id:dt-main-search-shortcut >> text:⌘K").color).toBe("#94949bff");
  await app.hover("id:dt-main-search");
  await app.wait(250);
  expect(app.viewStyle("id:dt-main-search")!.borderColors).toEqual(["#86868dff", "#86868dff", "#86868dff", "#86868dff"]);
  expect(app.spanStyle("id:dt-main-search >> text:Search files, components, commands...").color).toBe("#fafafaff");
  // Dots: dark danger / warning / success, 1pt #262629 ring.
  expect(app.viewStyle("id:dt-sim-dot-close")!.backgroundColor).toBe("#cb3c41ff");
  expect(app.viewStyle("id:dt-sim-dot-minimize")!.backgroundColor).toBe("#ffc53dff");
  expect(app.viewStyle("id:dt-sim-dot-zoom")!.backgroundColor).toBe("#237f66ff");
  expect(app.viewStyle("id:dt-sim-dot-close")!.borderColors).toEqual(["#262629ff", "#262629ff", "#262629ff", "#262629ff"]);
  // Windows controls: controls group rule subtle, hover fills dark; close hovers to dark danger solid #c6292eff.
  expect(app.viewStyle("id:dt-win-controls")!.borderColors![3]).toBe("#ffffff0f");
  await app.hover("id:dt-win-close");
  await app.wait(250);
  expect(app.viewStyle("id:dt-win-close")!.backgroundColor).toBe("#c6292eff");
  await app.hover("id:dt-win-minimize");
  await app.wait(250);
  const darkHover = app.viewStyle("id:dt-win-minimize")!.backgroundColor!;
  expect(darkHover).toBeTruthy();
  expect(darkHover).not.toBe("#c6292eff");
});
