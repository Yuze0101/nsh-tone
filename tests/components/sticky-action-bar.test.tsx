import { expect, open, test } from "nsh/test";
import {
  resolveStickyActionBadge,
  resolveStickyActionBarLabel,
  resolveStickyActionBarPosition,
  resolveStickyActionButtonVariant,
  STICKY_ACTION_BAR_FIXED,
  STICKY_ACTION_BAR_MAX_WIDTH,
} from "nsh-tone";

test("sticky action bar helpers resolve label, position, variants and badges", () => {
  expect(resolveStickyActionBarLabel("en")).toBe("Sticky action bar");
  expect(resolveStickyActionBarLabel("zh")).toBe("底部操作栏");
  expect(resolveStickyActionBarLabel("zh-CN")).toBe("底部操作栏");
  expect(resolveStickyActionBarLabel("zh-TW")).toBe("底部操作栏");
  expect(resolveStickyActionBarLabel("en", "Checkout bar")).toBe("Checkout bar");
  expect(resolveStickyActionBarLabel("zh-CN", "Checkout bar")).toBe("Checkout bar");
  expect(resolveStickyActionBarLabel("en", "")).toBe("Sticky action bar");
  expect(resolveStickyActionBarLabel("en", null)).toBe("Sticky action bar");

  const fixed = "fix" + "ed";
  expect(STICKY_ACTION_BAR_FIXED).toBe(fixed);
  expect(resolveStickyActionBarPosition(undefined)).toBe(fixed);
  expect(resolveStickyActionBarPosition(fixed)).toBe(fixed);
  expect(resolveStickyActionBarPosition("sticky")).toBe("sticky");
  expect(resolveStickyActionBarPosition("static")).toBe("static");
  expect(resolveStickyActionBarPosition("absolute")).toBe(fixed);
  expect(STICKY_ACTION_BAR_MAX_WIDTH).toBe(672);

  expect(resolveStickyActionButtonVariant(undefined, "primary")).toBe("primary");
  expect(resolveStickyActionButtonVariant(undefined, "secondary")).toBe("secondary");
  expect(resolveStickyActionButtonVariant("primary", "secondary")).toBe("primary");
  expect(resolveStickyActionButtonVariant("secondary", "primary")).toBe("secondary");
  expect(resolveStickyActionButtonVariant("accent", "primary")).toBe("accent");
  expect(resolveStickyActionButtonVariant("destructive", "primary")).toBe("destructive");
  expect(resolveStickyActionButtonVariant("ghost", "primary")).toBe("primary");
  expect(resolveStickyActionButtonVariant("link", "secondary")).toBe("secondary");

  expect(resolveStickyActionBadge(undefined)).toEqual({ kind: "none" });
  expect(resolveStickyActionBadge(false)).toEqual({ kind: "none" });
  expect(resolveStickyActionBadge(true)).toEqual({ kind: "dot" });
  expect(resolveStickyActionBadge(0)).toEqual({ kind: "text", text: "0" });
  expect(resolveStickyActionBadge(2)).toEqual({ kind: "text", text: "2" });
  expect(resolveStickyActionBadge(99)).toEqual({ kind: "text", text: "99" });
  expect(resolveStickyActionBadge(100)).toEqual({ kind: "text", text: "99+" });
  expect(resolveStickyActionBadge("New")).toEqual({ kind: "text", text: "New" });
  expect(resolveStickyActionBadge("")).toEqual({ kind: "text", text: "" });
});

async function disabledPress(app: Awaited<ReturnType<typeof open>>, selector: string): Promise<string> {
  try {
    await app.press(selector);
    return "";
  } catch (e) {
    return String((e as { code?: string }).code ?? e);
  }
}

test("ToneStickyActionBar renders static bar, icon actions, badges, summary and CTA layouts", async () => {
  const app = await open("./entries/sticky-action-bar.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.wait(200);

  // Docked bar: bottom Overlay spanning the window, 63pt tall (8/10 padding + 1 top rail + 44 row).
  expect(app.layout("id:sab-fixed-overlay")).toMatchObject({ x: 0, y: 837, width: 1000, height: 63 });
  expect(app.layout("id:sab-fixed")).toMatchObject({ x: 0, y: 837, width: 1000, height: 63 });
  expect(app.shows("id:sab-overlay")).toBe(false);

  // Static bar inside a 640pt preview: root 638×63, max-672 inner 610×44.
  expect(app.layout("id:sab-main")).toMatchObject({ x: 17, y: 130, width: 638, height: 63 });
  expect(app.layout("id:sab-main-inner")).toMatchObject({ x: 31, y: 139, width: 610, height: 44 });
  expect(app.layout("id:sab-main-row")).toMatchObject({ x: 31, y: 139, width: 610, height: 44 });
  const rootStyle = app.viewStyle("id:sab-main")!;
  expect(rootStyle.backgroundColor).toBe("#ffffffff");
  expect(rootStyle.borderWidths).toEqual([1, 0, 0, 0]);
  expect(rootStyle.borderColors![0]).toBe("#09090b11");
  expect(rootStyle.cornerRadii).toBeUndefined();
  expect(rootStyle.boxShadow!.length).toBe(1);
  expect(rootStyle.boxShadow![0]!.color).toBe("#09090b0a");
  const region = app.accessibility("id:sab-main")!;
  expect(region.role).toBe("region");
  expect(region.label).toBe("Sticky action bar");
  expect(region.name).toBe("Sticky action bar");

  // Leading group: 44pt icon buttons with 4pt gaps; wider label grows the button; 6pt summary inset.
  expect(app.layout("id:sab-main-leading")).toMatchObject({ x: 31, y: 139, width: 310, height: 44 });
  expect(app.layout("id:sab-main-icon-chat")).toMatchObject({ x: 31, y: 139, width: 44, height: 44 });
  expect(app.layout("id:sab-main-icon-save")).toMatchObject({ x: 79, y: 139, width: 44, height: 44 });
  expect(app.layout("id:sab-main-icon-bag")).toMatchObject({ x: 127, y: 139, width: 44, height: 44 });
  expect(app.layout("id:sab-main-icon-alerts")).toMatchObject({ x: 175, y: 139, width: 55, height: 44 });
  expect(app.layout("id:sab-main-icon-more")).toMatchObject({ x: 234, y: 139, width: 44, height: 44 });
  expect(app.layout("id:sab-main-summary")).toMatchObject({ x: 282, y: 153, width: 59, height: 17 });
  expect(app.texts("id:sab-price")).toEqual(["$24.00"]);
  const saveStyle = app.viewStyle("id:sab-main-icon-save")!;
  expect(saveStyle.backgroundColor).toBeUndefined();
  expect(saveStyle.cornerRadii).toEqual([10, 10, 10, 10]);
  const saveLabel = app.spanStyle("id:sab-main-icon-save-label >> text:Save >> nth=0")!;
  expect(saveLabel.color).toBe("#323236ff");
  expect(saveLabel.fontSize).toBe(13);
  expect(saveLabel.fontWeight).toBe(500);
  expect(saveLabel.lineHeight).toBe(13);
  expect(app.spanStyle("id:sab-main-icon-chat-label >> text:Chat >> nth=0")!.color).toBe("#323236ff");
  const chatAcc = app.accessibility("id:sab-main-icon-chat")!;
  expect(chatAcc.role).toBe("button");
  expect(chatAcc.label).toBe("Chat");
  expect(chatAcc.name).toBe("Chat");
  expect(chatAcc.pressed).toBeUndefined();
  expect(app.accessibility("id:sab-main-icon-save")!.pressed).toBe("false");

  // Badges: count pill 16×16 "2", dot 8×8, "99+" overflow pill; accent-solid with on-accent 12/600.
  expect(app.layout("id:sab-main-icon-bag-badge")).toMatchObject({ x: 150, y: 139, width: 16, height: 16 });
  expect(app.layout("id:sab-main-icon-alerts-badge")).toMatchObject({ x: 211, y: 139, width: 8, height: 8 });
  expect(app.layout("id:sab-main-icon-more-badge")).toMatchObject({ x: 245, y: 139, width: 28, height: 16 });
  expect(app.texts("id:sab-main-icon-bag-badge")).toEqual(["2"]);
  expect(app.texts("id:sab-main-icon-more-badge")).toEqual(["99+"]);
  expect(app.shows("id:sab-main-icon-alerts-badge-text")).toBe(false);
  const badgeStyle = app.viewStyle("id:sab-main-icon-bag-badge")!;
  expect(badgeStyle.backgroundColor).toBe("#09090bff");
  expect(badgeStyle.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  const dotStyle = app.viewStyle("id:sab-main-icon-alerts-badge")!;
  expect(dotStyle.backgroundColor).toBe("#09090bff");
  const badgeText = app.spanStyle("id:sab-main-icon-bag-badge-text >> text:2 >> nth=0")!;
  expect(badgeText.color).toBe("#ffffffff");
  expect(badgeText.fontSize).toBe(12);
  expect(badgeText.fontWeight).toBe(600);
  expect(badgeText.lineHeight).toBe(12);

  // Trailing actions: equal flex CTAs (141×32) with 8pt gap; single CTA fills 310pt.
  expect(app.layout("id:sab-main-actions")).toMatchObject({ x: 351, y: 145, width: 290, height: 32 });
  expect(app.layout("id:sab-main-secondary")).toMatchObject({ x: 351, y: 145, width: 141, height: 32 });
  expect(app.layout("id:sab-main-primary")).toMatchObject({ x: 500, y: 145, width: 141, height: 32 });
  expect(app.accessibility("id:sab-main-secondary")!.label).toBe("Add to Bag");
  expect(app.accessibility("id:sab-main-primary")!.label).toBe("Buy Now");
  const primaryStyle = app.viewStyle("id:sab-main-primary")!;
  expect(primaryStyle.backgroundColor).toBe("#09090bff");
  const secondaryStyle = app.viewStyle("id:sab-main-secondary")!;
  expect(secondaryStyle.backgroundColor).toBe("#ffffffff");
  expect(app.layout("id:sab-single-primary")).toMatchObject({ x: 31, y: 214, width: 310, height: 32 });
  // Sticky mode renders in flow (not in an Overlay): 638×51 CTA-only bar.
  expect(app.layout("id:sab-sticky")).toMatchObject({ width: 638, height: 51 });
  expect(app.accessibility("id:sab-sticky")!.role).toBe("region");
  expect(app.accessibility("id:sab-sticky-primary")!.label).toBe("Sticky CTA");
  const single = app.accessibility("id:sab-single")!;
  expect(single.label).toBe("Continue bar");
  expect(single.name).toBe("Continue bar");
  expect(app.accessibility("id:sab-single-primary")!.label).toBe("Continue");

  // CTA variants: accent and destructive fills with bevel shadow and 6pt radius.
  const boost = app.viewStyle("id:sab-variants-secondary")!;
  expect(boost.backgroundColor).toBe("#09090bff");
  expect(boost.cornerRadii).toEqual([6, 6, 6, 6]);
  expect(boost.borderWidths).toEqual([1, 1, 1, 1]);
  expect(boost.boxShadow!.length).toBeGreaterThan(0);
  const del = app.viewStyle("id:sab-variants-primary")!;
  expect(del.backgroundColor).toBe("#ce2d32ff");
  expect(app.accessibility("id:sab-variants-secondary")!.label).toBe("Boost");
  expect(app.accessibility("id:sab-variants-primary")!.label).toBe("Delete");

  // RTL: leading group flips to the right, actions to the left; badge mirrors to the left corner.
  expect(app.layout("id:sab-rtl-row")).toMatchObject({ x: 387, y: 214, width: 310, height: 44 });
  expect(app.layout("id:sab-rtl-leading")).toMatchObject({ x: 653, y: 214, width: 44, height: 44 });
  expect(app.layout("id:sab-rtl-actions")).toMatchObject({ x: 387, y: 220, width: 256, height: 32 });
  expect(app.layout("id:sab-rtl-icon-fav-badge")).toMatchObject({ x: 659, y: 214, width: 16, height: 16 });
  expect(app.accessibility("id:sab-rtl-icon-fav")!.pressed).toBe("true");
  expect(app.accessibility("id:sab-rtl")!.label).toBe("Sticky action bar");
});

test("ToneStickyActionBar handles icon presses, badge updates, loading, disabled and fixed actions", async () => {
  const app = await open("./entries/sticky-action-bar.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.wait(200);
  const log = () => app.texts("id:sab-log")[0] ?? "";
  const state = () => app.texts("id:sab-state")[0] ?? "";

  await app.press("id:sab-main-icon-chat");
  expect(log()).toBe("icon:chat");
  await app.press("id:sab-main-icon-save");
  expect(log()).toBe("icon:chat|icon:save");
  expect(state()).toContain("liked:true");
  expect(app.accessibility("id:sab-main-icon-save")!.pressed).toBe("true");
  expect(app.spanStyle("id:sab-main-icon-save-label >> text:Save >> nth=0")!.color).toBe("#09090bff");
  await app.press("id:sab-main-icon-bag");
  await app.press("id:sab-main-icon-alerts");
  expect(log()).toBe("icon:chat|icon:save|icon:bag|icon:alerts");
  // Disabled icon refuses presses.
  expect(app.enabled("id:sab-main-icon-more")).toBe(false);
  expect(app.viewStyle("id:sab-main-icon-more")!.opacity).toBeCloseTo(0.45, 2);
  expect(await disabledPress(app, "id:sab-main-icon-more")).toBe("ERR_NSH_TEST_DISABLED");
  expect(log()).toBe("icon:chat|icon:save|icon:bag|icon:alerts");

  // Secondary CTA increments the reactive bag badge (2 → 3); primary logs.
  await app.press("id:sab-main-secondary");
  expect(log()).toContain("secondary:add");
  expect(state()).toContain("cart:3");
  expect(app.texts("id:sab-main-icon-bag-badge")).toEqual(["3"]);
  await app.press("id:sab-main-primary");
  expect(log()).toContain("primary:buy");

  // Loading CTA blocks presses; disabled CTA dims and blocks; both recover.
  await app.press("id:ctl-busy");
  await app.wait(50);
  expect(state()).toContain("busy:true");
  expect(app.enabled("id:sab-main-primary")).toBe(false);
  const beforeBusy = log();
  expect(await disabledPress(app, "id:sab-main-primary")).toBe("ERR_NSH_TEST_DISABLED");
  expect(log()).toBe(beforeBusy);
  await app.press("id:ctl-busy");
  await app.press("id:ctl-primary-off");
  await app.wait(50);
  expect(app.viewStyle("id:sab-main-primary")!.opacity).toBeCloseTo(0.45, 2);
  expect(await disabledPress(app, "id:sab-main-primary")).toBe("ERR_NSH_TEST_DISABLED");
  await app.press("id:ctl-primary-off");
  await app.wait(50);
  await app.press("id:sab-main-primary");
  expect(log()).toContain("primary:buy");
  expect(log().split("|").filter((x) => x === "primary:buy").length).toBe(2);

  // Removing the secondary action widens the primary CTA to the full actions row.
  await app.press("id:ctl-secondary");
  await app.wait(50);
  expect(app.shows("id:sab-main-secondary")).toBe(false);
  expect(app.layout("id:sab-main-primary")).toMatchObject({ width: 290, height: 32 });
  await app.press("id:ctl-secondary");
  await app.wait(50);
  expect(app.layout("id:sab-main-primary")).toMatchObject({ width: 141, height: 32 });

  // zh region label.
  await app.press("id:ctl-zh");
  await app.wait(50);
  expect(app.accessibility("id:sab-main")!.label).toBe("底部操作栏");
  await app.press("id:ctl-zh");
  await app.wait(50);
  expect(app.accessibility("id:sab-main")!.label).toBe("Sticky action bar");

  // Hover fill on icon buttons.
  expect(app.viewStyle("id:sab-main-icon-save")!.backgroundColor).toBeUndefined();
  await app.hover("id:sab-main-icon-save");
  await app.wait(30);
  expect(app.viewStyle("id:sab-main-icon-save")!.backgroundColor).toBe("#09090b0a");
  await app.hover("id:sab-log");
  await app.wait(30);
  expect(app.viewStyle("id:sab-main-icon-save")!.backgroundColor).toBeUndefined();

  // Single, RTL, variants and fixed bar actions all fire.
  await app.press("id:sab-sticky-primary");
  await app.press("id:sab-single-primary");
  await app.press("id:sab-rtl-icon-fav");
  await app.press("id:sab-rtl-primary");
  await app.press("id:sab-variants-secondary");
  await app.press("id:sab-variants-primary");
  await app.press("id:sab-fixed-icon-fav");
  await app.press("id:sab-fixed-secondary");
  await app.press("id:sab-fixed-primary");
  expect(log()).toContain(
    "sticky:go|single:continue|rtl:icon|rtl:primary|variants:boost|variants:delete|fixed:icon|fixed:secondary|fixed:primary",
  );
});

test("ToneStickyActionBar docked overlay clears the software keyboard", async () => {
  const app = await open("./entries/sticky-action-bar.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
    keyboardHeight: 200,
  });
  await app.wait(200);
  expect(app.layout("id:sab-fixed-overlay")).toMatchObject({ x: 0, y: 637, width: 1000, height: 63 });
  expect(app.layout("id:sab-fixed")).toMatchObject({ x: 0, y: 637, width: 1000, height: 63 });
});

test("ToneStickyActionBar follows dark theme tokens", async () => {
  const app = await open("./entries/sticky-action-bar.tsx", {
    colorScheme: "dark",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.wait(200);
  const root = app.viewStyle("id:sab-main")!;
  expect(root.backgroundColor).toBe("#0a0a0bff");
  expect(root.borderColors![0]).toBe("#ffffff14");
  expect(root.boxShadow![0]!.color).toBe("#ffffff0f");
  expect(app.spanStyle("id:sab-main-icon-chat-label >> text:Chat >> nth=0")!.color).toBe("#d4d4d8ff");
  await app.press("id:sab-main-icon-save");
  await app.wait(30);
  expect(app.spanStyle("id:sab-main-icon-save-label >> text:Save >> nth=0")!.color).toBe("#fafafaff");
  await app.hover("id:sab-main-icon-save");
  await app.wait(30);
  expect(app.viewStyle("id:sab-main-icon-save")!.backgroundColor).toBe("#ffffff11");
  expect(app.viewStyle("id:sab-main-icon-bag-badge")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:sab-main-icon-bag-badge-text >> text:2 >> nth=0")!.color).toBe("#0a0a0bff");
  expect(app.viewStyle("id:sab-variants-secondary")!.backgroundColor).toBe("#fafafaff");
  expect(app.viewStyle("id:sab-variants-primary")!.backgroundColor).toBe("#c6292eff");
  expect(app.viewStyle("id:sab-main-primary")!.backgroundColor).toBe("#fafafaff");
});
