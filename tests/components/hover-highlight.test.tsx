import { expect, open, test } from "nsh/test";
import {
  HOVER_HIGHLIGHT_GAP,
  HOVER_HIGHLIGHT_ICON_LABEL_GAP,
  HOVER_HIGHLIGHT_ICON_OPACITY,
  HOVER_HIGHLIGHT_ICON_SIZE,
  HOVER_HIGHLIGHT_META_GAP,
  HOVER_HIGHLIGHT_PADDING_X,
  HOVER_HIGHLIGHT_PADDING_Y,
  HOVER_HIGHLIGHT_SPRING,
  resolveHoverHighlightNextIndex,
  resolveHoverHighlightOrientation,
  resolveHoverHighlightRole,
  resolveHoverHighlightTargetId,
} from "nsh-tone";

test("Hover highlight helpers: orientation, role, target id, keyboard navigation and metrics", () => {
  expect(resolveHoverHighlightOrientation("horizontal")).toBe("horizontal");
  expect(resolveHoverHighlightOrientation("vertical")).toBe("vertical");
  expect(resolveHoverHighlightOrientation(undefined)).toBe("vertical");
  expect(resolveHoverHighlightOrientation("grid")).toBe("vertical");
  expect(resolveHoverHighlightRole("listbox")).toBe("listbox");
  expect(resolveHoverHighlightRole("menu")).toBe("menu");
  expect(resolveHoverHighlightRole("group")).toBe("group");
  expect(resolveHoverHighlightRole(undefined)).toBeUndefined();
  expect(resolveHoverHighlightRole("dialog")).toBeUndefined();

  // Target: hovered wins over active; nullish fall through.
  expect(resolveHoverHighlightTargetId(undefined, undefined)).toBeNull();
  expect(resolveHoverHighlightTargetId(null, null)).toBeNull();
  expect(resolveHoverHighlightTargetId("sent", "inbox")).toBe("sent");
  expect(resolveHoverHighlightTargetId(null, "inbox")).toBe("inbox");
  expect(resolveHoverHighlightTargetId(undefined, "inbox")).toBe("inbox");
  expect(resolveHoverHighlightTargetId("sent", undefined)).toBe("sent");
  expect(resolveHoverHighlightTargetId("", "inbox")).toBe("");

  // Vertical: Down/Up wrap, Home/End, horizontal keys ignored.
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0, 3)).toBe(1);
  expect(resolveHoverHighlightNextIndex("ArrowDown", 2, 3)).toBe(0);
  expect(resolveHoverHighlightNextIndex("ArrowUp", 0, 3)).toBe(2);
  expect(resolveHoverHighlightNextIndex("ArrowUp", 1, 3)).toBe(0);
  expect(resolveHoverHighlightNextIndex("Home", 2, 3)).toBe(0);
  expect(resolveHoverHighlightNextIndex("End", 0, 3)).toBe(2);
  expect(resolveHoverHighlightNextIndex("ArrowRight", 0, 3, "vertical")).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowLeft", 0, 3, "vertical")).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0, 1)).toBe(0);
  expect(resolveHoverHighlightNextIndex("Enter", 0, 3)).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0, 0)).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowDown", -1, 3)).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowDown", 3, 3)).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0.5, 3)).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0, 2.5)).toBeNull();

  // Horizontal: Right/Left wrap, vertical keys ignored; RTL swaps Left/Right.
  expect(resolveHoverHighlightNextIndex("ArrowRight", 0, 3, "horizontal")).toBe(1);
  expect(resolveHoverHighlightNextIndex("ArrowRight", 2, 3, "horizontal")).toBe(0);
  expect(resolveHoverHighlightNextIndex("ArrowLeft", 0, 3, "horizontal")).toBe(2);
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0, 3, "horizontal")).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowUp", 0, 3, "horizontal")).toBeNull();
  expect(resolveHoverHighlightNextIndex("ArrowLeft", 0, 3, "horizontal", true)).toBe(1);
  expect(resolveHoverHighlightNextIndex("ArrowLeft", 2, 3, "horizontal", true)).toBe(0);
  expect(resolveHoverHighlightNextIndex("ArrowRight", 0, 3, "horizontal", true)).toBe(2);
  expect(resolveHoverHighlightNextIndex("ArrowRight", 1, 3, "horizontal", true)).toBe(0);
  expect(resolveHoverHighlightNextIndex("Home", 2, 3, "horizontal", true)).toBe(0);
  expect(resolveHoverHighlightNextIndex("End", 0, 3, "horizontal", true)).toBe(2);
  // RTL leaves vertical arrows alone.
  expect(resolveHoverHighlightNextIndex("ArrowDown", 0, 3, "vertical", true)).toBe(1);

  // Metrics mirror Tone's Tailwind spacing and snappy spring.
  expect(HOVER_HIGHLIGHT_GAP).toBe(2);
  expect(HOVER_HIGHLIGHT_PADDING_X).toBe(10);
  expect(HOVER_HIGHLIGHT_PADDING_Y).toBe(6);
  expect(HOVER_HIGHLIGHT_ICON_LABEL_GAP).toBe(8);
  expect(HOVER_HIGHLIGHT_META_GAP).toBe(10);
  expect(HOVER_HIGHLIGHT_ICON_OPACITY).toBe(0.75);
  expect(HOVER_HIGHLIGHT_ICON_SIZE).toBe(16);
  expect(HOVER_HIGHLIGHT_SPRING).toEqual({ type: "spring", stiffness: 520, damping: 38, mass: 0.9 });
});

test("ToneHoverHighlight renders listbox, menu, horizontal and RTL lists with light tokens and a11y", async () => {
  const app = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of [
    "Inbox",
    "12",
    "Sent",
    "Drafts",
    "Starred",
    "Archive",
    "99+",
    "Trash",
    "Profile",
    "Ctrl+P",
    "Preferences",
    "Ctrl+,",
    "Help & support",
    "F1",
    "Sign out",
    "Overview",
    "Activity",
    "Settings",
    "One",
    "Two",
    "Three",
  ]) {
    expect(texts).toContain(s);
  }

  // Vertical listbox: 240×218, 2pt gaps, 34/35pt rows, 10pt corners, 16pt icon, highlight on active inbox.
  expect(app.layout("id:hh-list")).toEqual({ x: 20, y: 61, width: 240, height: 218, hidden: false, clipped: false });
  expect(app.layout("id:hh-list-item-inbox")).toMatchObject({ x: 20, y: 61, width: 240, height: 34 });
  expect(app.layout("id:hh-list-item-inbox-icon")).toMatchObject({ x: 30, y: 70, width: 16, height: 16 });
  expect(app.layout("id:hh-list-item-inbox-label")).toMatchObject({ x: 54, y: 67, width: 39, height: 22 });
  expect(app.layout("id:hh-list-item-inbox-meta")).toMatchObject({ x: 235, y: 68, width: 15, height: 21 });
  expect(app.layout("id:hh-list-item-starred")).toMatchObject({ x: 20, y: 171, width: 240, height: 35 });
  expect(app.layout("id:hh-list-item-starred-label")).toMatchObject({ x: 54, y: 177, width: 54, height: 23 });
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 61, width: 240, height: 34 });
  expect(app.viewStyle("id:hh-list-item-inbox")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.viewStyle("id:hh-list-item-inbox-icon")!.opacity).toBe(0.75);
  const selected = app.viewStyle("id:hh-list-highlight")!;
  expect(selected.backgroundColor).toBe("#09090b0f");
  expect(selected.cornerRadii).toEqual([10, 10, 10, 10]);

  // Typography: active label 14/500 ink; others 14/400 secondary; meta 13/400 muted.
  const activeLabel = app.spanStyle("id:hh-list-item-inbox-label >> text:Inbox");
  expect(activeLabel.color).toBe("#09090bff");
  expect(activeLabel.fontSize).toBe(14);
  expect(activeLabel.fontWeight).toBe(500);
  expect(activeLabel.lineHeight).toBeCloseTo(22.68, 1);
  const idleLabel = app.spanStyle("id:hh-list-item-sent-label >> text:Sent");
  expect(idleLabel.color).toBe("#323236ff");
  expect(idleLabel.fontSize).toBe(14);
  expect(idleLabel.fontWeight).toBe(400);
  expect(idleLabel.lineHeight).toBeCloseTo(22.68, 1);
  const meta = app.spanStyle("id:hh-list-item-inbox-meta >> text:12");
  expect(meta.color).toBe("#4c4c52ff");
  expect(meta.fontSize).toBe(13);
  expect(meta.fontWeight).toBe(400);
  expect(meta.lineHeight).toBeCloseTo(21.06, 1);

  // Menu card: 240×139, no icons, first row 34pt, hover highlight absent without activeId.
  expect(app.layout("id:hh-menu")).toMatchObject({ x: 284, y: 61, width: 240, height: 139 });
  expect(app.layout("id:hh-menu-item-profile")).toMatchObject({ x: 284, y: 61, width: 240, height: 34 });
  expect(app.layout("id:hh-menu-item-profile-label")).toMatchObject({ x: 294, y: 67, width: 54, height: 22 });
  expect(app.layout("id:hh-menu-item-profile-meta")).toMatchObject({ x: 471, y: 68, width: 43, height: 21 });
  expect(app.layout("id:hh-menu-item-help-label")).toMatchObject({ x: 294, y: 140, width: 108, height: 17 });
  expect(app.layout("id:hh-menu-item-signout")).toMatchObject({ x: 284, y: 165, width: 240, height: 35 });
  expect(app.layout("id:hh-menu-highlight")).toBeNull();

  // Horizontal tabs: inline row 340×34 with 2pt gaps; active activity 124pt wide with sliding highlight.
  expect(app.layout("id:hh-tabs")).toMatchObject({ x: 548, y: 61, width: 340, height: 34 });
  expect(app.layout("id:hh-tabs-item-overview")).toMatchObject({ x: 548, y: 61, width: 106, height: 34 });
  expect(app.layout("id:hh-tabs-item-activity")).toMatchObject({ x: 656, y: 61, width: 124, height: 34 });
  expect(app.layout("id:hh-tabs-item-settings")).toMatchObject({ x: 782, y: 61, width: 106, height: 34 });
  expect(app.layout("id:hh-tabs-highlight")).toMatchObject({ x: 656, y: 61, width: 124, height: 34 });
  expect(app.viewStyle("id:hh-tabs-highlight")!.backgroundColor).toBe("#09090b0f");

  // RTL horizontal list (locale "ar"): items mirror right-to-left; active one sits rightmost.
  expect(app.layout("id:hh-rtl")).toMatchObject({ x: 548, y: 107, width: 151, height: 35 });
  expect(app.layout("id:hh-rtl-item-one")).toMatchObject({ x: 655, y: 107, width: 44, height: 35 });
  expect(app.layout("id:hh-rtl-item-two")).toMatchObject({ x: 609, y: 107, width: 44, height: 35 });
  expect(app.layout("id:hh-rtl-item-three")).toMatchObject({ x: 548, y: 107, width: 59, height: 35 });
  expect(app.layout("id:hh-rtl-highlight")).toMatchObject({ x: 655, y: 107, width: 44, height: 35 });

  // Accessibility: listbox/menu/group roles, option selected vs button current, names include meta.
  const listbox = app.accessibility("id:hh-list")!;
  expect(listbox).toMatchObject({ role: "listbox", label: "Mail folders", name: "Mail folders" });
  expect(listbox.children.map((c) => c.role)).toEqual(["option", "option", "option", "option", "option", "option"]);
  expect(app.accessibility("id:hh-list-item-inbox")).toMatchObject({
    role: "option",
    name: "Inbox 12",
    selected: true,
  });
  expect(app.accessibility("id:hh-list-item-sent")).toMatchObject({
    role: "option",
    name: "Sent 4",
    selected: false,
  });
  expect(app.accessibility("id:hh-list-item-starred")).toMatchObject({ role: "option", name: "Starred", selected: false });
  const menu = app.accessibility("id:hh-menu")!;
  expect(menu).toMatchObject({ role: "menu", label: "Account menu" });
  expect(menu.children.map((c) => c.role)).toEqual(["button", "button", "button", "button"]);
  expect(app.accessibility("id:hh-menu-item-profile")).toMatchObject({ role: "button", name: "Profile Ctrl+P" });
  expect(app.accessibility("id:hh-menu-item-help")).toMatchObject({ role: "button", name: "Help & support F1" });
  expect(app.accessibility("id:hh-menu-item-signout")).toMatchObject({ role: "button", name: "Sign out" });
  expect(app.accessibility("id:hh-tabs")).toMatchObject({ role: "group", label: "View switcher" });
  expect(app.accessibility("id:hh-tabs-item-activity")).toMatchObject({
    role: "button",
    name: "Activity 3",
    current: "true",
  });
  expect(app.accessibility("id:hh-tabs-item-overview")!.current ?? null).toBeNull();
  expect(app.accessibility("id:hh-rtl")!.children.map((c) => c.name)).toEqual(["One", "Two", "Three"]);
  expect(app.accessibility("id:hh-rtl-item-one")).toMatchObject({ role: "button", current: "true" });
});

test("ToneHoverHighlight renders function meta from the live row state", async () => {
  const app = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });
  expect(app.texts("id:hh-list-item-trash-meta")).toEqual(["0"]);
  await app.hover("id:hh-list-item-trash");
  await app.waitUntil(() => app.texts("id:hh-list-item-trash-meta")[0] === "hovered", {
    timeout: 2000,
  });
  await app.hover("id:hh-list-item-inbox");
  await app.waitUntil(() => app.texts("id:hh-list-item-trash-meta")[0] === "0", {
    timeout: 2000,
  });
});

test("hovering another row does not re-evaluate a row's meta function", async () => {
  const app = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });
  expect(app.texts("id:hh-isolated-item-first-meta")).toEqual(["calls:1"]);
  await app.hover("id:hh-isolated-item-second");
  await app.wait(80);
  expect(app.texts("id:hh-isolated-item-first-meta")).toEqual(["calls:1"]);
  // Hovering its own row updates just that row's meta.
  await app.hover("id:hh-isolated-item-first");
  await app.waitUntil(() => app.texts("id:hh-isolated-item-first-meta")[0] === "calls:2", {
    timeout: 2000,
  });
});

test("ToneHoverHighlight moves the highlight on hover, leave and select, and exposes JSX labels/metas", async () => {
  const app = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });

  // Hover Sent: highlight leaves the active Inbox (selected) for Sent (hover fill #09090b0a).
  await app.hover("id:hh-list-item-sent");
  await app.waitUntil(() => app.viewStyle("id:hh-list-highlight")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 97, width: 240, height: 35 });
  // The current selection keeps its selected fill while the hover highlight moves.
  expect(app.viewStyle("id:hh-list-item-inbox")!.backgroundColor).toBe("#09090b0f");
  expect(app.spanStyle("id:hh-list-item-sent-label >> text:Sent")).toMatchObject({
    color: "#09090bff",
    fontWeight: 400,
  });
  expect(app.spanStyle("id:hh-list-item-inbox-label >> text:Inbox")).toMatchObject({
    color: "#09090bff",
    fontWeight: 500,
  });

  // Hover Drafts: highlight follows the pointer row.
  await app.hover("id:hh-list-item-drafts");
  await app.waitUntil(() => app.layout("id:hh-list-highlight")?.y === 134, { timeout: 2000 });
  expect(app.layout("id:hh-list-highlight")).toMatchObject({
    x: 20,
    y: 134,
    width: 240,
    height: app.layout("id:hh-list-item-drafts")!.height,
  });
  expect(app.spanStyle("id:hh-list-item-drafts-label >> text:Drafts").color).toBe("#09090bff");

  // Leave the list: highlight falls back to the active Inbox with the selected fill.
  await app.hover("id:hh-scheme");
  await app.waitUntil(() => app.viewStyle("id:hh-list-highlight")?.backgroundColor === "#09090b0f", {
    timeout: 2000,
  });
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 61, width: 240, height: 34 });
  expect(app.spanStyle("id:hh-list-item-inbox-label >> text:Inbox").fontWeight).toBe(500);

  // Select Sent: active updates through the fixture, option selected state and ink weight move.
  await app.press("id:hh-list-item-sent");
  expect(app.texts("id:hh-active")[0]).toBe("sent");
  expect(app.texts("id:hh-log")[0]).toBe("list:sent");
  await app.waitUntil(() => app.accessibility("id:hh-list-item-sent")?.selected === true, { timeout: 2000 });
  await app.waitUntil(() => app.viewStyle("id:hh-list-highlight")?.backgroundColor === "#09090b0f", {
    timeout: 2000,
  });
  expect(app.accessibility("id:hh-list-item-inbox")!.selected).toBe(false);
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 97, width: 240, height: 35 });
  expect(app.spanStyle("id:hh-list-item-sent-label >> text:Sent").fontWeight).toBe(500);
  expect(app.spanStyle("id:hh-list-item-inbox-label >> text:Inbox").fontWeight).toBe(400);
  expect(app.spanStyle("id:hh-list-item-inbox-label >> text:Inbox").color).toBe("#323236ff");

  // Menu hover: Preferences row highlight with hover fill and ink label; pressing Sign out logs.
  await app.hover("id:hh-menu-item-preferences");
  await app.waitUntil(() => app.viewStyle("id:hh-menu-highlight")?.backgroundColor === "#09090b0a", {
    timeout: 2000,
  });
  expect(app.layout("id:hh-menu-highlight")).toMatchObject({ x: 284, y: 97, width: 240, height: 35 });
  expect(app.spanStyle("id:hh-menu-item-preferences-label >> text:Preferences").color).toBe("#09090bff");
  await app.press("id:hh-menu-item-signout");
  expect(app.texts("id:hh-log")[0]).toBe("list:sent|menu:signout");

  // Tabs hover: Overview highlight slides left over the active Activity fill; Activity keeps 500 ink.
  await app.hover("id:hh-tabs-item-overview");
  await app.waitUntil(() => app.layout("id:hh-tabs-highlight")?.x === 548, { timeout: 2000 });
  expect(app.layout("id:hh-tabs-highlight")).toMatchObject({ x: 548, y: 61, width: 106, height: 34 });
  expect(app.viewStyle("id:hh-tabs-highlight")!.backgroundColor).toBe("#09090b0a");
  expect(app.spanStyle("id:hh-tabs-item-overview-label >> text:Overview").color).toBe("#09090bff");
  expect(app.spanStyle("id:hh-tabs-item-activity-label >> text:Activity").fontWeight).toBe(500);
  await app.press("id:hh-tabs-item-settings");
  expect(app.texts("id:hh-log")[0]).toBe("list:sent|menu:signout|tabs:settings");

  // RTL hover mirrors onto the second item (left of active one), then returns when leaving.
  await app.hover("id:hh-rtl-item-two");
  await app.waitUntil(() => app.layout("id:hh-rtl-highlight")?.x === 609, { timeout: 2000 });
  expect(app.layout("id:hh-rtl-highlight")).toMatchObject({ x: 609, y: 107, width: 44, height: 35 });
  expect(app.viewStyle("id:hh-rtl-highlight")!.backgroundColor).toBe("#09090b0a");
  await app.press("id:hh-rtl-item-two");
  expect(app.texts("id:hh-log")[0]).toBe("list:sent|menu:signout|tabs:settings|rtl:two");
  await app.hover("id:hh-scheme");
  await app.waitUntil(() => app.layout("id:hh-rtl-highlight")?.x === 655, { timeout: 2000 });
  expect(app.viewStyle("id:hh-rtl-highlight")!.backgroundColor).toBe("#09090b0f");

  // Custom JSX label and meta render inside their wrappers with the composed accessible name.
  expect(app.spanStyle("id:hh-menu-item-help-label >> text:Help & support").fontSize).toBe(14);
  expect(app.spanStyle("id:hh-menu-item-help-meta >> text:F1").fontSize).toBe(14);
  expect(app.layout("id:hh-menu-item-help-label")).not.toBeNull();
  expect(app.layout("id:hh-menu-item-help-meta")).not.toBeNull();
});

test("ToneHoverHighlight keyboard roving (vertical and RTL horizontal) selects rows under reduced motion", async () => {
  const app = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
    reducedMotion: true,
    clock: {},
  });
  await app.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });

  // Tab 1 → scheme, Tab 2 → Inbox, Tab 3 → Sent (focus highlight follows, hover fill until active).
  await app.keyboard.press("tab");
  await app.keyboard.press("tab");
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 61, width: 240, height: 34 });
  await app.keyboard.press("tab");
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 97, width: 240, height: 35 });
  expect(app.viewStyle("id:hh-list-highlight")!.backgroundColor).toBe("#09090b0a");

  // Vertical arrows: Left/Right ignored; Up from Sent → Inbox; Down → Sent; End → Trash; Home → Inbox.
  await app.keyboard.press("left");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(97);
  await app.keyboard.press("right");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(97);
  await app.keyboard.press("up");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(61);
  await app.keyboard.press("down");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(97);
  await app.keyboard.press("end");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(244);
  await app.keyboard.press("home");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(61);

  // Space selects the focused row (active Sent → Inbox), updating selected state and highlight fill.
  await app.keyboard.press("down");
  await app.keyboard.press("space");
  expect(app.texts("id:hh-active")[0]).toBe("sent");
  expect(app.texts("id:hh-log")[0]).toBe("list:sent");
  expect(app.accessibility("id:hh-list-item-sent")!.selected).toBe(true);
  expect(app.accessibility("id:hh-list-item-inbox")!.selected).toBe(false);
  await app.keyboard.press("down");
  await app.keyboard.press("enter");
  expect(app.texts("id:hh-active")[0]).toBe("drafts");
  expect(app.texts("id:hh-log")[0]).toBe("list:sent|list:drafts");
  expect(app.layout("id:hh-list-highlight")!.y).toBe(134);
  expect(app.viewStyle("id:hh-list-highlight")!.backgroundColor).toBe("#09090b0f");

  // RTL horizontal keyboard: 15 tabs reach the first RTL item; Left moves forward, Right back, wrapping.
  const rtlApp = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
    reducedMotion: true,
    clock: {},
  });
  await rtlApp.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });
  for (let i = 0; i < 15; i++) await rtlApp.keyboard.press("tab");
  expect(rtlApp.layout("id:hh-rtl-highlight")).toMatchObject({ x: 655, y: 107, width: 44, height: 35 });
  await rtlApp.keyboard.press("left");
  expect(rtlApp.layout("id:hh-rtl-highlight")).toMatchObject({ x: 609, y: 107, width: 44, height: 35 });
  await rtlApp.keyboard.press("left");
  expect(rtlApp.layout("id:hh-rtl-highlight")).toMatchObject({ x: 548, y: 107, width: 59, height: 35 });
  await rtlApp.keyboard.press("left");
  expect(rtlApp.layout("id:hh-rtl-highlight")).toMatchObject({ x: 655, y: 107, width: 44, height: 35 });
  await rtlApp.keyboard.press("right");
  expect(rtlApp.layout("id:hh-rtl-highlight")).toMatchObject({ x: 548, y: 107, width: 59, height: 35 });
  await rtlApp.keyboard.press("down");
  expect(rtlApp.layout("id:hh-rtl-highlight")).toMatchObject({ x: 548, y: 107, width: 59, height: 35 });
  await rtlApp.keyboard.press("space");
  expect(rtlApp.texts("id:hh-log")[0]).toBe("rtl:three");
  // The fixture's RTL activeId stays "one"; selecting three only logs without changing selection.
  expect(rtlApp.accessibility("id:hh-rtl-item-one")!.current).toBe("true");
});

test("ToneHoverHighlight follows dark theme tokens", async () => {
  const app = await open("./entries/hover-highlight.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 900,
    platform: "linux",
  });
  await app.waitFor("text:HoverHighlight fixtures", { timeout: 3000 });
  await app.press("id:hh-scheme");
  await app.waitUntil(() => app.viewStyle("id:hh-list-highlight")?.backgroundColor === "#ffffff1a", {
    timeout: 2000,
  });
  expect(app.viewStyle("id:hh-list-highlight")!.cornerRadii).toEqual([10, 10, 10, 10]);
  expect(app.spanStyle("id:hh-list-item-inbox-label >> text:Inbox")).toMatchObject({
    color: "#fafafaff",
    fontWeight: 500,
  });
  expect(app.spanStyle("id:hh-list-item-sent-label >> text:Sent")).toMatchObject({
    color: "#d4d4d8ff",
    fontWeight: 400,
  });
  expect(app.spanStyle("id:hh-list-item-sent-meta >> text:4").color).toBe("#b4b4baff");
  await app.hover("id:hh-list-item-sent");
  await app.waitUntil(() => app.viewStyle("id:hh-list-highlight")?.backgroundColor === "#ffffff11", {
    timeout: 2000,
  });
  expect(app.layout("id:hh-list-highlight")).toMatchObject({ x: 20, y: 97, width: 240, height: 35 });
  expect(app.spanStyle("id:hh-list-item-sent-label >> text:Sent").color).toBe("#fafafaff");
  await app.hover("id:hh-scheme");
  await app.waitUntil(() => app.viewStyle("id:hh-list-highlight")?.backgroundColor === "#ffffff1a", {
    timeout: 2000,
  });
});
