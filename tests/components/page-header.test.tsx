import { expect, open, test } from "nsh/test";
import {
  PAGE_HEADER_ACTIONS_GAP,
  PAGE_HEADER_GAP,
  PAGE_HEADER_LEFT_GAP,
  PAGE_HEADER_META_GAP,
  PAGE_HEADER_PAD_BOTTOM,
  PAGE_HEADER_SM_BREAKPOINT,
  PAGE_HEADER_TITLE_GAP,
  PAGE_HEADER_TITLE_TRACKING,
  isPageHeaderNarrow,
  pageHeaderLook,
  resolvePageHeaderHeadingLevel,
} from "nsh-tone";
import { toneColor } from "../../packages/tone/src/looks/common";

const rec = (v: unknown): Record<string, unknown> => v as Record<string, unknown>;

test("TonePageHeader look helpers: constants, heading levels, breakpoint and styles", () => {
  expect(PAGE_HEADER_SM_BREAKPOINT).toBe(640);
  expect(PAGE_HEADER_GAP).toBe(8);
  expect(PAGE_HEADER_PAD_BOTTOM).toBe(20);
  expect(PAGE_HEADER_TITLE_GAP).toBe(10);
  expect(PAGE_HEADER_LEFT_GAP).toBe(4);
  expect(PAGE_HEADER_META_GAP).toBe(12);
  expect(PAGE_HEADER_ACTIONS_GAP).toBe(8);
  expect(PAGE_HEADER_TITLE_TRACKING).toBe(-0.022);
  expect(resolvePageHeaderHeadingLevel("h1")).toBe(1);
  expect(resolvePageHeaderHeadingLevel("h2")).toBe(2);
  expect(resolvePageHeaderHeadingLevel("h3")).toBe(3);
  expect(resolvePageHeaderHeadingLevel(undefined)).toBe(1);
  expect(isPageHeaderNarrow(639)).toBe(true);
  expect(isPageHeaderNarrow(640)).toBe(false);
  expect(isPageHeaderNarrow(undefined)).toBe(false);

  const look = pageHeaderLook({ viewportWidth: 900 });
  expect(rec(look.rootStyle)).toMatchObject({
    flexDirection: "column",
    gap: 8,
    width: "100%",
    minWidth: 0,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: toneColor("tone-border"),
  });
  const unbordered = rec(pageHeaderLook({ bordered: false }).rootStyle);
  expect(unbordered.paddingBottom).toBeUndefined();
  expect(unbordered.borderBottomWidth).toBeUndefined();
  expect(rec(look.rowStyle)).toMatchObject({
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  });
  expect(rec(pageHeaderLook({ viewportWidth: 500 }).rowStyle)).toMatchObject({
    flexDirection: "column",
    alignItems: "stretch",
  });
  expect(rec(look.titleStyle)).toMatchObject({
    fontSize: 25,
    fontWeight: 600,
    color: toneColor("tone-ink"),
  });
  expect(rec(look.titleStyle).letterSpacing).toBeCloseTo(-0.55, 2);
  expect(rec(look.titleStyle).lineHeight).toBe(28);
  expect(rec(look.metaStyle)).toMatchObject({ fontSize: 13, color: toneColor("tone-ink-muted") });
  expect(rec(look.actionsStyle)).toMatchObject({
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  });
});

test("TonePageHeader renders breadcrumb, title, status, meta, actions and bordered rule", async () => {
  const app = await open("./entries/page-header.tsx", {
    colorScheme: "light",
    width: 1000,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Page header fixtures", { timeout: 3000 });
  const texts = app.texts().join("|");
  for (const s of ["Release history", "Live", "Today 09:14 · 128 events", "Preview", "Publish revision", "Workspace", "Releases", "Billing", "3 plans"]) {
    expect(texts).toContain(s);
  }

  // Breadcrumb wraps the Trail landmark; title role header level 1.
  expect(app.shows("id:ph-main-breadcrumb")).toBe(true);
  expect(app.accessibility("id:ph-crumbs")!.role).toBe("navigation");
  const titleAcc = app.accessibility("id:ph-main-title")!;
  expect(titleAcc.role).toBe("header");
  expect(titleAcc.level).toBe(1);
  expect(app.texts("id:ph-main-title")).toEqual(["Release history"]);
  expect(app.spanStyle("id:ph-main-title >> text:Release history")!.fontSize).toBe(25);

  // Status and actions render in their slots; bordered rule on the root.
  expect(app.shows("id:ph-main-status")).toBe(true);
  expect(app.shows("id:ph-main-actions")).toBe(true);
  expect(app.texts("id:ph-main-meta")[0]).toContain("Today 09:14 · 128 events");
  const rootStyle = app.viewStyle("id:ph-main")!;
  expect(rootStyle.backgroundColor).toBeUndefined();
  expect(rootStyle.borderColors?.[2]).toBe("#e8e8ebff");
  expect(rootStyle.borderWidths?.[2] ?? 1).toBe(1);

  // Heading level and unbordered plain header.
  expect(app.accessibility("id:ph-plain-title")!.level).toBe(2);
  expect(app.viewStyle("id:ph-plain")!.borderWidths).toBeUndefined();
  expect(app.shows("id:ph-plain-status")).toBe(false);
  expect(app.shows("id:ph-plain-actions")).toBe(false);

  // Actions press and log.
  await app.press("id:ph-publish");
  await app.waitUntil(() => app.texts("id:ph-log")[0] === "log:publish", { timeout: 3000 });
  await app.press("id:ph-secondary");
  await app.waitUntil(() => app.texts("id:ph-log")[0] === "log:preview", { timeout: 3000 });

  // Explicit narrow viewportWidth stacks the title column above actions.
  expect(app.shows("id:ph-narrow-actions")).toBe(true);
  expect(app.layout("id:ph-narrow-actions")!.y).toBeGreaterThan(app.layout("id:ph-narrow-title-line")?.y ?? app.layout("id:ph-narrow")!.y);
});

test("TonePageHeader follows dark scheme", async () => {
  const app = await open("./entries/page-header.tsx", {
    colorScheme: "dark",
    width: 1000,
    height: 1200,
    platform: "linux",
  });
  await app.waitFor("text:Page header fixtures", { timeout: 3000 });
  expect(app.spanStyle("id:ph-main-title >> text:Release history").color).toBe("#fafafaff");
  expect(app.viewStyle("id:ph-main")!.borderColors?.[2]).toBe("#262629ff");
  await app.press("id:ph-scheme");
  await app.waitUntil(() => app.spanStyle("id:ph-main-title >> text:Release history").color === "#09090bff", { timeout: 3000 });
});
