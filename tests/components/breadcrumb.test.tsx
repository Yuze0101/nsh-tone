import { expect, open, test } from "nsh/test";

async function disabledPress(app: Awaited<ReturnType<typeof open>>, selector: string): Promise<string> {
  try {
    await app.press(selector);
    return "";
  } catch (e) {
    return String((e as { code?: string }).code ?? e);
  }
}

test("ToneBreadcrumb renders a trail with links, buttons, static text, current page and icons", async () => {
  const app = await open("./entries/breadcrumb.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:Breadcrumb fixtures", { timeout: 3000 });

  const nav = app.accessibility("id:bc-basic")!;
  expect(nav.role).toBe("navigation");
  expect(nav.label).toBe("Breadcrumb");
  const root = app.layout("id:bc-basic")!;
  expect(root.width).toBeLessThan(860);

  // Four crumbs; separators appear before items 1, 2 and 3 (not before item 0).
  for (let i = 0; i < 4; i += 1) expect(app.shows(`id:bc-basic-item-${i}`)).toBe(true);
  expect(app.shows("id:bc-basic-separator-0")).toBe(false);
  expect(app.shows("id:bc-basic-separator-1")).toBe(true);
  expect(app.shows("id:bc-basic-separator-2")).toBe(true);
  expect(app.shows("id:bc-basic-separator-3")).toBe(true);
  const sep = app.layout("id:bc-basic-separator-1")!;
  expect(sep.width).toBe(13);
  expect(sep.height).toBe(13);

  // First two crumbs are links (one with a built-in icon, one with JSX), then static text, then current.
  expect(app.accessibility("id:bc-basic-link-0")!.role).toBe("link");
  expect(app.accessibility("id:bc-basic-link-0")!.label).toBe("Workspace");
  expect(app.accessibility("id:bc-basic-link-1")!.role).toBe("link");
  expect(app.accessibility("id:bc-basic-link-1")!.label).toBe("Components");
  expect(app.shows("id:bc-basic-jsx-icon")).toBe(true);
  expect(app.shows("id:bc-basic-text-2")).toBe(true);
  expect(app.accessibility("id:bc-basic-text-2")!.role).not.toBe("link");
  expect(app.accessibility("id:bc-basic-current")!.current).toBe("page");
  expect(app.accessibility("id:bc-basic-current")!.role).not.toBe("button");
  expect(app.accessibility("id:bc-basic-text-2")!.role).not.toBe("button");
  expect(app.texts("id:bc-basic-label-3")).toContain("Button");

  // Label typography: sm 13/18; links 400 secondary, current 500 ink; icon wrapper dims to 75%.
  const linkText = app.spanStyle("id:bc-basic-label-0 >> text:Workspace >> nth=0")!;
  expect(linkText.fontSize).toBe(13);
  expect(linkText.color).toBe("#323236ff");
  expect(linkText.fontWeight).toBe(400);
  const current = app.spanStyle("id:bc-basic-label-3 >> text:Button >> nth=0")!;
  expect(current.fontSize).toBe(13);
  expect(current.color).toBe("#09090bff");
  expect(current.fontWeight).toBe(500);
  expect(app.layout("id:bc-basic-link-0")!.height).toBe(22);

  // Pressing links runs their onClick handler.
  await app.press("id:bc-basic-link-0");
  expect(app.texts("id:bc-basic-log")).toContain("basic workspace");
  await app.press("id:bc-basic-link-1");
  expect(app.texts("id:bc-basic-log")).toContain("basic components");

  // Unsafe hrefs fall back to buttons; safe external hrefs render as links.
  expect(app.accessibility("id:bc-safe-link-0")!.role).toBe("button");
  expect(app.accessibility("id:bc-safe-link-1")!.role).toBe("button");
  expect(app.accessibility("id:bc-safe-link-2")!.role).toBe("link");
  await app.press("id:bc-safe-link-0");
  await app.press("id:bc-safe-link-1");
  expect(app.texts("id:bc-basic-log")).toContain("basic proto");

  // Hover on an interactive crumb: row gets bg-hover and its label switches to ink.
  await app.hover("id:bc-safe-link-1");
  await app.waitUntil(() => app.viewStyle("id:bc-safe-link-1")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  await app.waitUntil(
    () => app.spanStyle("id:bc-safe-label-1 >> text:Proto >> nth=0")!.color === "#09090bff",
    { timeout: 1500 }
  );
  await app.hover("id:root-title");
  await app.waitUntil(() => app.viewStyle("id:bc-safe-link-1")?.backgroundColor !== "#09090b0a", { timeout: 1500 });
  expect(app.spanStyle("id:bc-safe-label-1 >> text:Proto >> nth=0")!.color).toBe("#323236ff");

  // Custom separator replaces the chevrons.
  expect(app.shows("id:bc-sep-separator-1")).toBe(false);
  expect(app.texts("id:bc-sep").join("|")).toContain("/");

  // Medium size: 14pt/20 line height, 24pt interactive crumb box.
  expect(app.spanStyle("id:bc-md-label-0 >> text:Workspace >> nth=0")!.fontSize).toBe(14);
  expect(app.spanStyle("id:bc-md-label-0 >> text:Workspace >> nth=0")!.lineHeight).toBe(20);
  expect(app.layout("id:bc-md-link-0")!.height).toBe(24);
  expect(app.layout("id:bc-md-separator-1")!.width).toBe(13);

  // Accessible name override (ariaLabel wins over accessibilityLabel).
  expect(app.accessibility("id:bc-aria")!.label).toBe("You are here");

  // Disabled crumbs dim to 45% and refuse presses.
  expect(app.viewStyle("id:bc-disabled-link-0")!.opacity).toBeCloseTo(0.45, 2);
  expect(app.viewStyle("id:bc-disabled-link-1")!.opacity).toBeCloseTo(0.45, 2);
  expect(await disabledPress(app, "id:bc-disabled-link-0")).toBe("ERR_NSH_TEST_DISABLED");
  expect(await disabledPress(app, "id:bc-disabled-link-1")).toBe("ERR_NSH_TEST_DISABLED");
  expect(app.texts("id:bc-basic-log")).toContain("basic proto");

  // RTL locale renders the trail and its separators (the chevron transform is not exposed by viewStyle).
  expect(app.shows("id:bc-rtl-item-0")).toBe(true);
  expect(app.shows("id:bc-rtl-separator-1")).toBe(true);
  expect(app.texts("id:bc-rtl-label-0")).toContain("البداية");
  expect(app.accessibility("id:bc-rtl-current")!.current).toBe("page");
});

test("ToneBreadcrumb collapses middle crumbs into an ellipsis menu with onClick, href and onNavigate", async () => {
  const app = await open("./entries/breadcrumb.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:Breadcrumb fixtures", { timeout: 3000 });

  // maxItems 4 of 6: head 0, ellipsis, tail 4 and 5; hidden 1..3 absent.
  expect(app.shows("id:bc-collapsed-item-0")).toBe(true);
  expect(app.shows("id:bc-collapsed-item-1")).toBe(false);
  expect(app.shows("id:bc-collapsed-item-2")).toBe(false);
  expect(app.shows("id:bc-collapsed-item-3")).toBe(false);
  expect(app.shows("id:bc-collapsed-item-4")).toBe(true);
  expect(app.shows("id:bc-collapsed-item-5")).toBe(true);
  expect(app.shows("id:bc-collapsed-separator-ellipsis")).toBe(true);
  expect(app.accessibility("id:bc-collapsed-current")!.current).toBe("page");

  // Ellipsis trigger: 24pt square, button, named "More breadcrumbs", three dots.
  const ellipsis = app.accessibility("id:bc-collapsed-ellipsis")!;
  expect(ellipsis.role).toBe("button");
  expect(ellipsis.label).toBe("More breadcrumbs");
  const box = app.layout("id:bc-collapsed-ellipsis")!;
  expect(box.width).toBe(24);
  expect(box.height).toBe(24);

  // Open the menu: hidden rows appear in order (Docs, Guides, API).
  await app.press("id:bc-collapsed-ellipsis");
  await app.waitFor("id:bc-collapsed-menu-crumb-0", { timeout: 3000 });
  expect(app.texts("id:bc-collapsed-menu-crumb-0").join(" ")).toContain("Docs");
  expect(app.texts("id:bc-collapsed-menu-crumb-1").join(" ")).toContain("Guides");
  expect(app.texts("id:bc-collapsed-menu-crumb-2").join(" ")).toContain("API");

  // Hidden href crumb with onNavigate reports the safe href and item, then closes.
  await app.press("id:bc-collapsed-menu-crumb-1");
  await app.waitUntil(() => app.texts("id:bc-collapsed-log").includes("collapsed nav /guides Guides"), { timeout: 2000 });
  await app.waitUntil(() => !app.shows("id:bc-collapsed-menu-crumb-1"), { timeout: 2000 });

  // Hidden onClick crumb calls onClick.
  await app.press("id:bc-collapsed-ellipsis");
  await app.waitFor("id:bc-collapsed-menu-crumb-0", { timeout: 3000 });
  await app.press("id:bc-collapsed-menu-crumb-0");
  await app.waitUntil(() => app.texts("id:bc-collapsed-log").includes("collapsed docs"), { timeout: 2000 });

  // Hidden external href goes to onNavigate as given.
  await app.press("id:bc-collapsed-ellipsis");
  await app.waitFor("id:bc-collapsed-menu-crumb-2", { timeout: 3000 });
  await app.press("id:bc-collapsed-menu-crumb-2");
  await app.waitUntil(
    () => app.texts("id:bc-collapsed-log").includes("collapsed nav https://example.com/api API"),
    { timeout: 2000 }
  );

  // maxItems 3 collapses 4 items to head + ellipsis + tail; maxItems 2 never collapses.
  expect(app.shows("id:bc-collapse-3-item-0")).toBe(true);
  expect(app.shows("id:bc-collapse-3-ellipsis")).toBe(true);
  expect(app.shows("id:bc-collapse-3-item-1")).toBe(false);
  expect(app.shows("id:bc-collapse-3-item-2")).toBe(false);
  expect(app.shows("id:bc-collapse-3-item-3")).toBe(true);
  expect(app.shows("id:bc-nocollapse-ellipsis")).toBe(false);
  expect(app.shows("id:bc-nocollapse-item-0")).toBe(true);
  expect(app.shows("id:bc-nocollapse-item-3")).toBe(true);

  // Chinese copy: landmark 面包屑导航 and ellipsis 更多路径.
  expect(app.accessibility("id:bc-zh")!.label).toBe("面包屑导航");
  expect(app.accessibility("id:bc-zh-ellipsis")!.label).toBe("更多路径");
  expect(app.shows("id:bc-zh-ellipsis")).toBe(true);

  // Custom JSX icon on a hidden item renders inside the menu row.
  await app.press("id:bc-jsx-label-ellipsis");
  await app.waitFor("id:bc-jsx-label-menu-crumb-0", { timeout: 3000 });
  expect(app.shows("id:bc-jsx-label-menu-crumb-0")).toBe(true);
});

test("ToneBreadcrumb wraps and truncates the current crumb on narrow screens", async () => {
  const app = await open("./entries/breadcrumb-narrow.tsx", { colorScheme: "light", width: 390, height: 400, platform: "linux" });
  await app.waitFor("text:narrow breadcrumb fixture", { timeout: 3000 });

  const root = app.layout("id:bc-narrow")!;
  expect(root.width).toBeLessThanOrEqual(358);
  // Current label is capped at min(240, 60vw) = 234 on a 390pt window.
  const currentLabel = app.layout("id:bc-narrow-label-4")!;
  expect(currentLabel.width).toBeLessThanOrEqual(234);
  expect(currentLabel.height).toBe(18);
  // The long trail wraps: the last interactive crumb sits below the first.
  expect(app.layout("id:bc-narrow-link-3")!.y).toBeGreaterThan(app.layout("id:bc-narrow-link-0")!.y);
  expect(app.shows("id:bc-narrow-current")).toBe(true);
  expect(app.accessibility("id:bc-narrow-current")!.current).toBe("page");
});

test("ToneBreadcrumb recolours across the dark scheme", async () => {
  const app = await open("./entries/breadcrumb.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:Breadcrumb fixtures", { timeout: 3000 });
  expect(app.spanStyle("id:bc-basic-label-0 >> text:Workspace >> nth=0")!.color).toBe("#323236ff");
  expect(app.spanStyle("id:bc-basic-label-3 >> text:Button >> nth=0")!.color).toBe("#09090bff");

  await app.press("id:toggle-scheme");
  await app.waitUntil(
    () => app.spanStyle("id:bc-basic-label-0 >> text:Workspace >> nth=0")!.color === "#d4d4d8ff",
    { timeout: 1500 }
  );
  expect(app.spanStyle("id:bc-basic-label-3 >> text:Button >> nth=0")!.color).toBe("#fafafaff");
  await app.hover("id:bc-safe-link-1");
  await app.waitUntil(() => app.viewStyle("id:bc-safe-link-1")?.backgroundColor === "#ffffff11", { timeout: 1500 });
  await app.waitUntil(
    () => app.spanStyle("id:bc-safe-label-1 >> text:Proto >> nth=0")!.color === "#fafafaff",
    { timeout: 1500 }
  );
  await app.hover("id:root-title");
  await app.waitUntil(() => app.viewStyle("id:bc-safe-link-1")?.backgroundColor !== "#ffffff11", { timeout: 1500 });
  await app.press("id:toggle-scheme");
  await app.waitUntil(
    () => app.spanStyle("id:bc-basic-label-0 >> text:Workspace >> nth=0")!.color === "#323236ff",
    { timeout: 1500 }
  );
});
