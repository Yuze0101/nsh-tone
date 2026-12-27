import { expect, open, test } from "nsh/test";
import {
  SETTINGS_SECTION_BORDER_PAD_TOP,
  SETTINGS_SECTION_FOOTER_PAD_Y,
  SETTINGS_SECTION_GAP,
  SETTINGS_SECTION_LEFT_GAP,
  SETTINGS_SECTION_MD_BREAKPOINT,
  SETTINGS_SECTION_STACK_GAP,
  SETTINGS_SECTION_TITLE_GAP,
  isSettingsSectionWide,
  settingsSectionLook,
} from "nsh-tone";
import { toneColor } from "../../packages/tone/src/looks/common";

const rec = (v: unknown): Record<string, unknown> => v as Record<string, unknown>;

test("ToneSettingsSection look helpers: constants, breakpoint and styles", () => {
  expect(SETTINGS_SECTION_MD_BREAKPOINT).toBe(768);
  expect(SETTINGS_SECTION_GAP).toBe(24);
  expect(SETTINGS_SECTION_STACK_GAP).toBe(16);
  expect(SETTINGS_SECTION_BORDER_PAD_TOP).toBe(24);
  expect(SETTINGS_SECTION_TITLE_GAP).toBe(6);
  expect(SETTINGS_SECTION_LEFT_GAP).toBe(6);
  expect(SETTINGS_SECTION_FOOTER_PAD_Y).toBe(12);
  expect(isSettingsSectionWide(767)).toBe(false);
  expect(isSettingsSectionWide(768)).toBe(true);
  expect(isSettingsSectionWide(undefined)).toBe(false);

  const wide = settingsSectionLook({ viewportWidth: 900 });
  expect(rec(wide.rootStyle)).toMatchObject({
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 24,
    width: "100%",
    minWidth: 0,
  });
  expect(rec(wide.leftStyle)).toMatchObject({ width: "33.333%", flexShrink: 0 });
  expect(rec(wide.rightStyle)).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 0 });
  const stacked = settingsSectionLook({ viewportWidth: 600 });
  expect(rec(stacked.rootStyle)).toMatchObject({ flexDirection: "column", gap: 16 });
  expect(rec(stacked.leftStyle)).toMatchObject({ width: "100%" });
  expect(rec(stacked.rightStyle)).toMatchObject({ width: "100%" });

  const bordered = settingsSectionLook({ viewportWidth: 900, bordered: true });
  expect(rec(bordered.rootStyle)).toMatchObject({
    borderTopWidth: 1,
    borderTopColor: toneColor("tone-border"),
    paddingTop: 24,
  });
  expect(rec(wide.titleStyle)).toMatchObject({
    fontSize: 15,
    fontWeight: 600,
    color: toneColor("tone-ink"),
  });
  expect(rec(wide.hintStyle).color).toBe(toneColor("tone-ink-muted"));
  expect(rec(wide.hintStyle).fontSize).toBe(13);
  expect(rec(wide.cardStyle)).toMatchObject({
    backgroundColor: toneColor("tone-bg-card"),
    borderColor: toneColor("tone-border"),
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
  });
  expect(typeof rec(wide.cardStyle).boxShadow).toBe("string");
  expect(rec(wide.contentStyle).padding).toBe(20);
  expect(rec(wide.footerStyle)).toMatchObject({
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: toneColor("tone-border-subtle"),
    backgroundColor: toneColor("tone-bg-subtle"),
    paddingHorizontal: 20,
    paddingVertical: 12,
  });
});

test("ToneSettingsSection renders responsive rows, card surface, footer, bare and bordered", async () => {
  const app = await open("./entries/settings-section.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("text:Settings section fixtures", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of [
    "Auto-save",
    "Synced",
    "Changes save automatically after a short pause.",
    "Enable cloud sync",
    "Sync on Wi-Fi only",
    "Updated just now",
    "Save now",
    "Bare section",
    "Rendered without the card surface.",
    "Bare body content",
    "Bordered section",
  ]) {
    expect(texts).toContain(s);
  }

  // Title role/level; status and hint slots.
  expect(app.accessibility("id:ss-main-title")!.role).toBe("header");
  expect(app.accessibility("id:ss-main-title")!.level).toBe(2);
  expect(app.texts("id:ss-main-title")).toEqual(["Auto-save"]);
  expect(app.shows("id:ss-main-status")).toBe(true);
  expect(app.texts("id:ss-main-hint")).toEqual(["Changes save automatically after a short pause."]);
  expect(app.spanStyle("id:ss-main-hint >> text:Changes save automatically after a short pause.")!.fontSize).toBe(13);

  // Wide window: left third and right card side by side; card fills remaining width.
  const main = app.layout("id:ss-main")!;
  const title = app.layout("id:ss-main-title")!;
  const card = app.layout("id:ss-main-card")!;
  expect(title.x).toBe(main.x);
  expect(Math.abs(card.y - title.y)).toBeLessThanOrEqual(2);
  expect(Math.round(card.x - main.x)).toBeGreaterThan(200);
  expect(main.width - card.width).toBeGreaterThan(200);
  expect(card.height).toBeGreaterThan(80);
  const cardStyle = app.viewStyle("id:ss-main-card")!;
  expect(cardStyle.backgroundColor).toBe("#ffffffff");
  expect(cardStyle.borderColors?.[0]).toBe("#e8e8ebff");
  expect(cardStyle.cornerRadii).toEqual([16, 16, 16, 16]);
  expect(cardStyle.boxShadow).toBeDefined();

  // Content and footer inside the card; footer has subtle fill and subtle top rule.
  const content = app.layout("id:ss-main-content")!;
  expect(content.x).toBeGreaterThanOrEqual(card.x);
  const footer = app.layout("id:ss-main-footer")!;
  expect(Math.abs(footer.x - card.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(footer.width - card.width)).toBeLessThanOrEqual(4);
  expect(footer.y).toBeGreaterThanOrEqual(content.y + content.height - 1);
  const footerStyle = app.viewStyle("id:ss-main-footer")!;
  expect(footerStyle.backgroundColor).toBe("#fafafaff");
  expect(footerStyle.borderColors?.includes("#09090b0e")).toBe(true);
  const cloud = app.accessibility("id:ss-cloud")!;
  expect(cloud.role).toBe("switch");
  await app.press("id:ss-save");
  await app.waitUntil(() => app.texts("id:ss-log")[0] === "presses:1", { timeout: 3000 });
  await app.press("id:ss-cloud");
  await app.waitUntil(() => app.texts("id:ss-cloud-state")[0] === "cloud:false", { timeout: 3000 });

  // Bare section: no card, body rendered directly; no footer.
  expect(app.shows("id:ss-bare-card")).toBe(false);
  expect(app.shows("id:ss-bare-body")).toBe(true);
  expect(app.shows("id:ss-bare-footer")).toBe(false);
  expect(app.shows("id:ss-bare-body")).toBe(true);
  expect(app.texts().join("|")).toContain("Bare body content");

  // Bordered section adds top rule; stacks on the narrow viewport.
  const borderedStyle = app.viewStyle("id:ss-bordered")!;
  expect(borderedStyle.borderColors?.[0]).toBe("#e8e8ebff");
  const narrowTitle = app.layout("id:ss-narrow-title")!;
  const narrowCard = app.layout("id:ss-narrow-card")!;
  expect(narrowCard.y).toBeGreaterThan(narrowTitle.y + narrowTitle.height);
  expect(app.layout("id:ss-narrow")!.width).toBe(narrowCard.width);
});

test("ToneSettingsSection contentClassName, style and dark scheme", async () => {
  const app = await open("./entries/settings-section.tsx", {
    colorScheme: "dark",
    width: 1000,
    height: 1800,
    platform: "linux",
  });
  await app.waitFor("text:Settings section fixtures", { timeout: 3000 });
  expect(app.viewStyle("id:ss-main-card")!.backgroundColor).toBe("#171719ff");
  expect(app.viewStyle("id:ss-main-card")!.borderColors?.[0]).toBe("#262629ff");
  expect(app.viewStyle("id:ss-main-footer")!.backgroundColor).toBe("#121213ff");
  expect(app.spanStyle("id:ss-main-title >> text:Auto-save").color).toBe("#fafafaff");
  expect(app.spanStyle("id:ss-main-hint >> text:Changes save automatically after a short pause.").color).toBe("#b4b4baff");
  await app.press("id:ss-scheme");
  await app.waitUntil(() => app.viewStyle("id:ss-main-card")!.backgroundColor === "#ffffffff", { timeout: 3000 });
  expect(app.viewStyle("id:ss-main-card")!.borderColors?.[0]).toBe("#e8e8ebff");
  expect(app.viewStyle("id:ss-main-footer")!.backgroundColor).toBe("#fafafaff");
  expect(app.spanStyle("id:ss-main-title >> text:Auto-save").color).toBe("#09090bff");
});
