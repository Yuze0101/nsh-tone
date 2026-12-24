import { expect, open, test } from "nsh/test";

test("ToneToc renders desktop outline, depth indents, indicator and scrollspy jumps", async () => {
  const app = await open("./entries/toc.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:TOC fixtures", { timeout: 3000 });

  // Navigation landmark, header and row semantics.
  const root = app.accessibility("id:toc-basic")!;
  expect(root.role).toBe("navigation");
  expect(root.label).toBe("On this page");
  expect(app.layout("id:toc-basic-header")!.height).toBe(18);
  expect(app.layout("id:toc-basic-list")!.y).toBe(124);
  const title = app.spanStyle("id:toc-basic-title >> text:On this page >> nth=0")!;
  expect(title.fontSize).toBe(13);
  expect(title.fontWeight).toBe(500);
  expect(title.lineHeight).toBe(18);
  expect(title.color).toBe("#505056ff");

  const overview = app.accessibility("id:toc-basic-item-overview")!;
  expect(overview.role).toBe("link");
  expect(overview.name).toBe("Overview");
  expect(overview.current).toBe("location");
  const auth = app.accessibility("id:toc-basic-item-auth")!;
  expect(auth.name).toBe("Authentication");
  expect(auth.current).toBeUndefined();
  expect(app.accessibility("id:toc-basic-item-limits")!.name).toBe("Rate Limits v2");
  expect(app.accessibility("id:toc-basic-item-webhooks")!.name).toBe("Webhooks");

  // Row geometry: 30pt rows (32 with a badge), 10pt radius, depth indent 10 + depth × 12.
  expect(app.layout("id:toc-basic")!.width).toBe(200);
  expect(app.layout("id:toc-basic-item-overview")!.height).toBe(30);
  expect(app.layout("id:toc-basic-item-auth")!.height).toBe(30);
  expect(app.layout("id:toc-basic-item-limits")!.height).toBe(32);
  expect(app.layout("id:toc-basic-item-webhooks")!.height).toBe(30);
  expect(app.viewStyle("id:toc-basic-item-overview")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.layout("id:toc-basic-item-overview-label")!.x).toBe(20 + 10);
  expect(app.layout("id:toc-basic-item-auth-label")!.x).toBe(20 + 22);
  expect(app.layout("id:toc-basic-item-limits-label")!.x).toBe(20 + 22);
  expect(app.layout("id:toc-basic-item-webhooks-label")!.x).toBe(20 + 10);

  // Typography: active 13pt/500 ink, inactive 13pt/400 secondary.
  const activeLabel = app.spanStyle("id:toc-basic-item-overview-label >> text:Overview >> nth=0")!;
  expect(activeLabel.fontSize).toBe(13);
  expect(activeLabel.fontWeight).toBe(500);
  expect(activeLabel.lineHeight).toBe(18);
  expect(activeLabel.color).toBe("#09090bff");
  const inactiveLabel = app.spanStyle("id:toc-basic-item-auth-label >> text:Authentication >> nth=0")!;
  expect(inactiveLabel.fontSize).toBe(13);
  expect(inactiveLabel.fontWeight).toBe(400);
  expect(inactiveLabel.color).toBe("#323236ff");

  // Active indicator and badge pill.
  expect(app.layout("id:toc-basic-indicator")!.x).toBe(20);
  expect(app.layout("id:toc-basic-indicator")!.y).toBe(124);
  expect(app.layout("id:toc-basic-indicator")!.width).toBe(200);
  expect(app.layout("id:toc-basic-indicator")!.height).toBe(30);
  expect(app.viewStyle("id:toc-basic-indicator")!.backgroundColor).toBe("#09090b0f");
  expect(app.viewStyle("id:toc-basic-indicator")!.cornerRadii).toEqual([10, 10, 10, 10]);
  const badge = app.viewStyle("id:toc-basic-item-limits-badge")!;
  expect(badge.backgroundColor).toBe("#fafafaff");
  expect(badge.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(app.layout("id:toc-basic-item-limits-badge")!.height).toBe(20);
  const badgeText = app.spanStyle("id:toc-basic-item-limits-badge-text >> text:v2 >> nth=0")!;
  expect(badgeText.fontSize).toBe(12);
  expect(badgeText.fontWeight).toBe(500);
  expect(badgeText.color).toBe("#505056ff");
  expect(app.texts("id:toc-basic-status")).toEqual(["y 0 · active overview · none · none"]);

  // Hover fills the inactive row with hover paper and lifts its label to ink.
  await app.hover("id:toc-basic-item-limits");
  await app.waitUntil(() => app.viewStyle("id:toc-basic-item-limits")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  expect(app.spanStyle("id:toc-basic-item-limits-label >> text:Rate Limits >> nth=0")!.color).toBe("#09090bff");
  await app.hover("id:root-title");
  await app.waitUntil(() => app.viewStyle("id:toc-basic-item-limits")?.backgroundColor === undefined, { timeout: 1500 });
  expect(app.spanStyle("id:toc-basic-item-limits-label >> text:Rate Limits >> nth=0")!.color).toBe("#323236ff");

  // Pressing Authentication scrolls the content Scroll to offset − scrollOffset (300 − 80 = 220).
  const scrollBox = app.layout("id:toc-content-scroll")!;
  expect(scrollBox.width).toBe(360);
  expect(scrollBox.height).toBe(240);
  expect(app.layout("id:toc-sec-auth")!.y).toBe(628);
  await app.press("id:toc-basic-item-auth");
  await app.waitFor("text:y 220 · active auth · active auth · click auth Authentication", { timeout: 3000 });
  expect(app.accessibility("id:toc-basic-item-auth")!.current).toBe("location");
  expect(app.accessibility("id:toc-basic-item-overview")!.current).toBeUndefined();
  expect(app.layout("id:toc-basic-indicator")!.y).toBe(app.layout("id:toc-basic-item-auth")!.y);
  expect(app.spanStyle("id:toc-basic-item-auth-label >> text:Authentication >> nth=0")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:toc-basic-item-auth-label >> text:Authentication >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:toc-basic-item-overview-label >> text:Overview >> nth=0")!.fontWeight).toBe(400);
  expect(app.spanStyle("id:toc-basic-item-overview-label >> text:Overview >> nth=0")!.color).toBe("#323236ff");
  const authAfter = app.layout("id:toc-sec-auth")!;
  expect(Math.abs(authAfter.y - scrollBox.y - 80)).toBeLessThanOrEqual(1);

  // Wheel scrollspy: no callback until the next section passes scrollY + 80.
  await app.wheel("id:toc-content-scroll", { y: 250 });
  await app.waitFor("text:y 470 · active auth · active auth · click auth Authentication", { timeout: 3000 });
  expect(app.accessibility("id:toc-basic-item-auth")!.current).toBe("location");
  expect(app.accessibility("id:toc-basic-item-limits")!.current).toBeUndefined();
  await app.wheel("id:toc-content-scroll", { y: 200 });
  await app.waitFor("text:y 670 · active limits · active limits · click auth Authentication", { timeout: 3000 });
  expect(app.accessibility("id:toc-basic-item-limits")!.current).toBe("location");
  expect(app.accessibility("id:toc-basic-item-auth")!.current).toBeUndefined();
  expect(app.layout("id:toc-basic-indicator")!.y).toBe(app.layout("id:toc-basic-item-limits")!.y);
  expect(app.spanStyle("id:toc-basic-item-limits-label >> text:Rate Limits >> nth=0")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:toc-basic-item-limits-label >> text:Rate Limits >> nth=0")!.color).toBe("#09090bff");

  // Pressing Webhooks jumps to 940 − 80 = 860 and scrollspy keeps it active.
  await app.press("id:toc-basic-item-webhooks");
  await app.waitFor("text:y 860 · active webhooks · active webhooks · click webhooks Webhooks", { timeout: 3000 });
  expect(app.accessibility("id:toc-basic-item-webhooks")!.current).toBe("location");
  expect(app.layout("id:toc-basic-indicator")!.y).toBe(app.layout("id:toc-basic-item-webhooks")!.y);
  const webhooksAfter = app.layout("id:toc-sec-webhooks")!;
  expect(Math.abs(webhooksAfter.y - scrollBox.y - 80)).toBeLessThanOrEqual(1);
});

test("ToneToc maps levels and depths, supports controlled activeId, missing titles, RTL and empty items", async () => {
  const app = await open("./entries/toc.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:TOC fixtures", { timeout: 3000 });

  // level − minLevel (3): depths 0, 1, 2, 0 → label x 470, 482, 494, 470 in a column at x 460.
  expect(app.layout("id:toc-levels-item-one-label")!.x).toBe(470);
  expect(app.layout("id:toc-levels-item-two-label")!.x).toBe(482);
  expect(app.layout("id:toc-levels-item-three-label")!.x).toBe(494);
  expect(app.layout("id:toc-levels-item-four-label")!.x).toBe(470);
  expect(app.layout("id:toc-levels-item-three")!.height).toBe(32);
  expect(app.accessibility("id:toc-levels-item-one")!.current).toBe("location");
  expect(app.accessibility("id:toc-levels-item-three")!.name).toBe("Tokens new");

  // Explicit depth wins over level; title null hides the header; ariaLabel names the landmark.
  expect(app.shows("id:toc-mixed-header")).toBe(false);
  expect(app.shows("id:toc-mixed-title")).toBe(false);
  expect(app.accessibility("id:toc-mixed")!.label).toBe("Section map");
  expect(app.layout("id:toc-mixed-item-alpha-label")!.x).toBe(690);
  expect(app.layout("id:toc-mixed-item-beta-label")!.x).toBe(690);
  expect(app.layout("id:toc-mixed-item-gamma-label")!.x).toBe(702);
  expect(app.layout("id:toc-mixed-item-delta-label")!.x).toBe(726);
  await app.press("id:toc-mixed-item-gamma");
  await app.waitFor("text:simple mixed gamma", { timeout: 2000 });
  expect(app.accessibility("id:toc-mixed-item-gamma")!.current).toBe("location");
  expect(app.layout("id:toc-mixed-indicator")!.y).toBe(app.layout("id:toc-mixed-item-gamma")!.y);

  // Controlled activeId: click reports onActiveChange + onItemClick but the prop stays authoritative.
  expect(app.accessibility("id:toc-controlled-item-overview")!.current).toBe("location");
  await app.press("id:toc-controlled-item-auth");
  await app.waitFor("text:controlled pick auth · ask auth", { timeout: 2000 });
  expect(app.accessibility("id:toc-controlled-item-overview")!.current).toBe("location");
  expect(app.accessibility("id:toc-controlled-item-auth")!.current).toBeUndefined();
  await app.press("id:toc-ctrl-set-limits");
  await app.waitFor("id:toc-controlled-item-limits", { timeout: 2000 });
  await app.waitUntil(() => app.accessibility("id:toc-controlled-item-limits")?.current === "location", { timeout: 1500 });
  expect(app.accessibility("id:toc-controlled-item-overview")!.current).toBeUndefined();
  expect(app.layout("id:toc-controlled-indicator")!.y).toBe(app.layout("id:toc-controlled-item-limits")!.y);

  // RTL mirrors the logical start indent; explicit title names the landmark.
  expect(app.accessibility("id:toc-rtl")!.label).toBe("محتويات");
  const rtlRow = app.layout("id:toc-rtl-item-overview")!;
  const rtlTop = app.layout("id:toc-rtl-item-overview-label")!;
  const rtlMid = app.layout("id:toc-rtl-item-auth-label")!;
  expect(rtlTop.x + rtlTop.width).toBe(rtlRow.x + rtlRow.width - 10);
  expect(rtlMid.x + rtlMid.width).toBe(rtlRow.x + rtlRow.width - 22);

  // Empty items render nothing at all.
  expect(app.shows("id:toc-empty")).toBe(false);
  expect(app.shows("id:toc-empty-wrap-button")).toBe(true);
});

test("ToneToc mobile trigger opens the sheet with a 44pt touch list and updates the active title", async () => {
  const app = await open("./entries/toc.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:TOC fixtures", { timeout: 3000 });

  const nav = app.accessibility("id:toc-mobile")!;
  expect(nav.role).toBe("navigation");
  expect(nav.label).toBe("On this page");
  const trigger = app.accessibility("id:toc-mobile-trigger")!;
  expect(trigger.role).toBe("button");
  expect(trigger.name).toBe("On this page Overview");
  expect(trigger.expanded).toBe(false);
  expect(app.layout("id:toc-mobile-trigger")!.height).toBe(44);
  expect(app.layout("id:toc-mobile-trigger")!.width).toBe(220);
  const triggerBox = app.viewStyle("id:toc-mobile-trigger")!;
  expect(triggerBox.backgroundColor).toBe("#ffffffe0");
  expect(triggerBox.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(triggerBox.borderWidths).toEqual([1, 1, 1, 1]);
  expect(triggerBox.borderColors![0]).toBe("#09090b14");
  const triggerTitle = app.spanStyle("id:toc-mobile-trigger-title >> text:On this page >> nth=0")!;
  expect(triggerTitle.fontSize).toBe(13);
  expect(triggerTitle.fontWeight).toBe(500);
  expect(triggerTitle.color).toBe("#505056ff");
  expect(app.spanStyle("id:toc-mobile-trigger-separator >> text:/ >> nth=0")!.color).toBe("#d4d4d8ff");
  const triggerActive = app.spanStyle("id:toc-mobile-trigger-active >> text:Overview >> nth=0")!;
  expect(triggerActive.fontSize).toBe(13);
  expect(triggerActive.fontWeight).toBe(500);
  expect(triggerActive.color).toBe("#09090bff");
  expect(app.shows("id:toc-mobile-trigger-chevron")).toBe(true);
  expect(app.shows("id:toc-mobile-sheet-content")).toBe(false);

  // Opening shows the bottom sheet with the touch outline.
  await app.press("id:toc-mobile-trigger");
  await app.waitFor("id:toc-mobile-sheet-content", { timeout: 2000 });
  expect(app.accessibility("id:toc-mobile-trigger")!.expanded).toBe(true);
  expect(app.accessibility("role:dialog[On this page]")!.role).toBe("dialog");
  expect(app.texts("id:toc-mobile-sheet-title")).toEqual(["On this page"]);
  expect(app.accessibility("id:toc-mobile-sheet-close")!.label).toBe("Close");
  expect(app.layout("id:toc-mobile-sheet-list")!.width).toBe(866);
  expect(app.layout("id:toc-mobile-sheet-list")!.height).toBe(182);
  for (const id of ["overview", "auth", "limits", "webhooks"]) {
    expect(app.layout(`id:toc-mobile-item-${id}`)!.height).toBe(44);
    expect(app.viewStyle(`id:toc-mobile-item-${id}`)!.cornerRadii).toEqual([10, 10, 10, 10]);
  }
  expect(app.layout("id:toc-mobile-item-overview-label")!.height).toBe(20);
  const touchActive = app.spanStyle("id:toc-mobile-item-overview-label >> text:Overview >> nth=0")!;
  expect(touchActive.fontSize).toBe(14);
  expect(touchActive.fontWeight).toBe(500);
  expect(touchActive.lineHeight).toBe(20);
  expect(touchActive.color).toBe("#09090bff");
  expect(app.accessibility("id:toc-mobile-item-overview")!.role).toBe("link");
  expect(app.accessibility("id:toc-mobile-item-overview")!.current).toBe("location");
  expect(app.accessibility("id:toc-mobile-item-limits")!.name).toBe("Rate Limits v2");
  expect(app.layout("id:toc-mobile-indicator")!.height).toBe(44);
  expect(app.viewStyle("id:toc-mobile-indicator")!.backgroundColor).toBe("#09090b0f");
  await app.hover("id:toc-mobile-item-limits");
  await app.waitUntil(() => app.viewStyle("id:toc-mobile-item-limits")?.backgroundColor === "#09090b0a", { timeout: 1500 });
  const touchInactive = app.spanStyle("id:toc-mobile-item-limits-label >> text:Rate Limits >> nth=0")!;
  expect(touchInactive.fontWeight).toBe(400);
  expect(touchInactive.color).toBe("#09090bff");

  // Choosing a section closes the sheet, logs the click and updates the trigger title.
  await app.press("id:toc-mobile-item-limits");
  await app.waitFor("text:mobile limits · click limits", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:toc-mobile-sheet-content"), { timeout: 2000 });
  const afterTrigger = app.accessibility("id:toc-mobile-trigger")!;
  expect(afterTrigger.name).toBe("On this page Rate Limits");
  expect(afterTrigger.expanded).toBe(false);
  expect(app.texts("id:toc-mobile-trigger-active")).toEqual(["Rate Limits"]);
  expect(app.spanStyle("id:toc-mobile-trigger-active >> text:Rate Limits >> nth=0")!.color).toBe("#09090bff");

  // Reopening reflects the new active item; Escape closes it.
  await app.press("id:toc-mobile-trigger");
  await app.waitFor("id:toc-mobile-sheet-content", { timeout: 2000 });
  expect(app.accessibility("id:toc-mobile-item-limits")!.current).toBe("location");
  expect(app.layout("id:toc-mobile-indicator")!.y).toBe(app.layout("id:toc-mobile-item-limits")!.y);
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:toc-mobile-sheet-content"), { timeout: 2000 });
  expect(app.accessibility("id:toc-mobile-trigger")!.expanded).toBe(false);

  // Chinese mobile copy: trigger 本页目录/目录, sheet 本页目录, close 关闭.
  const zhTrigger = app.accessibility("id:toc-zh-mobile-trigger")!;
  expect(zhTrigger.name).toBe("本页目录 快速概览");
  expect(app.texts("id:toc-zh-mobile-trigger-title")).toEqual(["本页目录"]);
  await app.press("id:toc-zh-mobile-trigger");
  await app.waitFor("id:toc-zh-mobile-sheet-content", { timeout: 2000 });
  expect(app.texts("id:toc-zh-mobile-sheet-title")).toEqual(["本页目录"]);
  expect(app.accessibility("id:toc-zh-mobile-sheet-close")!.label).toBe("关闭");
  await app.keyboard.press("escape");
  await app.waitUntil(() => !app.shows("id:toc-zh-mobile-sheet-content"), { timeout: 2000 });
});

test("ToneToc supports Chinese desktop copy and dark tokens", async () => {
  const app = await open("./entries/toc.tsx", { colorScheme: "light", width: 900, height: 1200, platform: "linux" });
  await app.waitFor("text:TOC fixtures", { timeout: 3000 });

  expect(app.accessibility("id:toc-zh")!.label).toBe("本页目录");
  expect(app.texts("id:toc-zh-title")).toEqual(["本页目录"]);
  expect(app.accessibility("id:toc-zh-item-overview")!.name).toBe("快速概览 v2");
  expect(app.accessibility("id:toc-zh-item-overview")!.current).toBe("location");
  await app.press("id:toc-zh-item-webhooks");
  await app.waitUntil(() => app.accessibility("id:toc-zh-item-webhooks")?.current === "location", { timeout: 2000 });
  expect(app.accessibility("id:toc-zh-item-overview")!.current).toBeUndefined();
  expect(app.layout("id:toc-zh-indicator")!.y).toBe(app.layout("id:toc-zh-item-webhooks")!.y);

  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:toc-basic-item-overview-label") !== undefined && app.spanStyle("id:toc-basic-item-overview-label >> text:Overview >> nth=0")?.color === "#fafafaff", { timeout: 2000 });
  expect(app.viewStyle("id:toc-basic-indicator")!.backgroundColor).toBe("#ffffff1a");
  expect(app.spanStyle("id:toc-basic-item-overview-label >> text:Overview >> nth=0")!.fontWeight).toBe(500);
  expect(app.spanStyle("id:toc-basic-item-webhooks-label >> text:Webhooks >> nth=0")!.color).toBe("#d4d4d8ff");
  expect(app.spanStyle("id:toc-basic-title >> text:On this page >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:toc-basic-item-limits-badge")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:toc-basic-item-limits-badge-text >> text:v2 >> nth=0")!.color).toBe("#b4b4baff");
  const darkTrigger = app.viewStyle("id:toc-mobile-trigger")!;
  expect(darkTrigger.backgroundColor).toBe("#18181be6");
  expect(darkTrigger.borderColors![0]).toBe("#ffffff24");
  expect(app.spanStyle("id:toc-mobile-trigger-title >> text:On this page >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:toc-mobile-trigger-active >> text:Overview >> nth=0")!.color).toBe("#fafafaff");
  await app.hover("id:toc-basic-item-webhooks");
  await app.waitUntil(() => app.viewStyle("id:toc-basic-item-webhooks")?.backgroundColor === "#ffffff11", { timeout: 1500 });

  await app.hover("id:root-title");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:toc-basic-indicator")?.backgroundColor === "#09090b0f", { timeout: 2000 });
  expect(app.spanStyle("id:toc-basic-item-overview-label >> text:Overview >> nth=0")!.color).toBe("#09090bff");
  expect(app.spanStyle("id:toc-basic-title >> text:On this page >> nth=0")!.color).toBe("#505056ff");
  expect(app.viewStyle("id:toc-basic-item-limits-badge")!.backgroundColor).toBe("#fafafaff");
});

test("ToneToc auto-switches to the sticky mobile trigger on narrow viewports", async () => {
  const app = await open("./entries/toc-narrow.tsx", { colorScheme: "light", width: 390, height: 700, platform: "linux" });
  await app.waitFor("text:Overview", { timeout: 3000 });

  expect(app.accessibility("id:toc-narrow")!.label).toBe("On this page");
  expect(app.accessibility("id:toc-narrow-trigger")!.name).toBe("On this page Overview");
  expect(app.accessibility("id:toc-narrow-trigger")!.expanded).toBe(false);
  expect(app.shows("id:toc-narrow-list")).toBe(false);
  expect(app.layout("id:toc-narrow-trigger")!.x).toBe(16);
  expect(app.layout("id:toc-narrow-trigger")!.y).toBe(16);
  expect(app.layout("id:toc-narrow-trigger")!.width).toBe(358);
  expect(app.layout("id:toc-narrow-trigger")!.height).toBe(44);
  expect(app.texts("id:toc-narrow-status")).toEqual(["y 0 · active overview · none"]);

  // mobileTrigger={false} keeps the desktop outline even in a narrow window.
  expect(app.shows("id:toc-narrow-plain-list")).toBe(true);
  expect(app.shows("id:toc-narrow-plain-trigger")).toBe(false);
  expect(app.layout("id:toc-narrow-plain-item-alpha")!.height).toBe(30);

  // Sheet rows fill the panel width, 44pt tall with 14pt/20 touch labels.
  await app.press("id:toc-narrow-trigger");
  await app.waitFor("id:toc-narrow-sheet-content", { timeout: 2000 });
  expect(app.texts("id:toc-narrow-sheet-title")).toEqual(["On this page"]);
  expect(app.layout("id:toc-narrow-sheet-list")!.width).toBe(356);
  expect(app.layout("id:toc-narrow-item-overview")!.width).toBe(356);
  expect(app.layout("id:toc-narrow-item-overview")!.height).toBe(44);
  expect(app.layout("id:toc-narrow-item-overview-label")!.height).toBe(20);
  const label = app.spanStyle("id:toc-narrow-item-overview-label >> text:Overview >> nth=0")!;
  expect(label.fontSize).toBe(14);
  expect(label.fontWeight).toBe(500);
  expect(label.color).toBe("#09090bff");

  // Choosing Rate Limits scrolls the page Scroll to 1272 − 80 = 1192, activates it and closes the sheet.
  await app.press("id:toc-narrow-item-limits");
  await app.waitFor("text:y 1192 · active limits · click limits", { timeout: 3000 });
  await app.waitUntil(() => !app.shows("id:toc-narrow-sheet-content"), { timeout: 2000 });
  expect(app.accessibility("id:toc-narrow-trigger")!.name).toBe("On this page Rate Limits");
  expect(app.texts("id:toc-narrow-trigger-active")).toEqual(["Rate Limits"]);
  expect(app.layout("id:toc-narrow-sec-2")!.y).toBe(80);

  // The trigger sticks 8pt below the viewport top once the page scrolls.
  expect(app.layout("id:toc-narrow-trigger")!.y).toBe(8);
  await app.wheel("id:toc-narrow-page", { y: 500 });
  await app.waitFor("text:y 1692 · active limits · click limits", { timeout: 3000 });
  expect(app.layout("id:toc-narrow-trigger")!.y).toBe(8);
  expect(app.layout("id:toc-narrow-page")!.height).toBe(700);
});
