import { expect, open, test } from "nsh/test";
import {
  formatInfiniteScrollError,
  resolveInfiniteScrollCopy,
  resolveInfiniteScrollDisplayError,
  resolveInfiniteScrollState,
  resolveInfiniteScrollThreshold,
  shouldTriggerInfiniteScroll,
} from "nsh-tone";

test("infinite scroll helpers resolve copy, threshold, trigger, error text and state", () => {
  // Localized copy with overrides (empty overrides are kept).
  expect(resolveInfiniteScrollCopy("en")).toEqual({
    loading: "Loading…",
    end: "No more items",
    retry: "Failed · Tap to retry",
    loadMore: "Load more",
  });
  expect(resolveInfiniteScrollCopy("zh-CN")).toEqual({
    loading: "加载中…",
    end: "已经到底了",
    retry: "加载失败，点击重试",
    loadMore: "加载更多",
  });
  expect(
    resolveInfiniteScrollCopy("zh-TW", {
      loadingLabel: "努力加载",
      endLabel: "",
      retryLabel: "重试",
      loadMoreLabel: "下一页",
    }),
  ).toEqual({ loading: "努力加载", end: "", retry: "重试", loadMore: "下一页" });

  // Trigger threshold: default 180, rounded, clamped at 0, invalid -> 180.
  expect(resolveInfiniteScrollThreshold(undefined)).toBe(180);
  expect(resolveInfiniteScrollThreshold(0)).toBe(0);
  expect(resolveInfiniteScrollThreshold(120)).toBe(120);
  expect(resolveInfiniteScrollThreshold(89.6)).toBe(90);
  expect(resolveInfiniteScrollThreshold(-40)).toBe(0);
  expect(resolveInfiniteScrollThreshold(Number.NaN)).toBe(180);
  expect(resolveInfiniteScrollThreshold(Infinity)).toBe(180);

  // Proximity: sentinel top within viewport + threshold (content points).
  expect(shouldTriggerInfiniteScroll(432, 0, 220, 180)).toBe(false);
  expect(shouldTriggerInfiniteScroll(400, 0, 220, 180)).toBe(true);
  expect(shouldTriggerInfiniteScroll(432, 32, 220, 180)).toBe(true);
  expect(shouldTriggerInfiniteScroll(624, 100, 218, 180)).toBe(false);
  expect(shouldTriggerInfiniteScroll(624, 226, 218, 180)).toBe(true);
  expect(shouldTriggerInfiniteScroll(624, 600, 218, 180)).toBe(true);
  expect(shouldTriggerInfiniteScroll(undefined, 0, 220, 180)).toBe(false);
  expect(shouldTriggerInfiniteScroll(100, Number.NaN, 220, 180)).toBe(false);
  expect(shouldTriggerInfiniteScroll(100, 0, 0, 180)).toBe(false);
  expect(shouldTriggerInfiniteScroll(100, 0, 220, Number.NaN)).toBe(false);

  // Error token and visible display text.
  expect(formatInfiniteScrollError(new Error("Network down"))).toBe("Network down");
  expect(formatInfiniteScrollError(new Error("   "))).toBe("__failed__");
  expect(formatInfiniteScrollError("plain failure")).toBe("__failed__");
  expect(formatInfiniteScrollError(undefined)).toBe("__failed__");
  expect(resolveInfiniteScrollDisplayError(false, "Retry")).toBeNull();
  expect(resolveInfiniteScrollDisplayError(null, "Retry")).toBeNull();
  expect(resolveInfiniteScrollDisplayError(undefined, "Retry")).toBeNull();
  expect(resolveInfiniteScrollDisplayError(true, "Retry")).toBe("Retry");
  expect(resolveInfiniteScrollDisplayError("  ", "Retry")).toBe("Retry");
  expect(resolveInfiniteScrollDisplayError("__failed__", "Retry")).toBe("Retry");
  expect(resolveInfiniteScrollDisplayError("Network down", "Retry")).toBe("Network down");

  // State order: loading > error > idle/end.
  expect(resolveInfiniteScrollState(true, true, true)).toBe("loading");
  expect(resolveInfiniteScrollState(false, true, true)).toBe("error");
  expect(resolveInfiniteScrollState(false, false, true)).toBe("idle");
  expect(resolveInfiniteScrollState(false, false, false)).toBe("end");
});

test("ToneInfiniteScroll renders idle, loading, end and custom labels with expected typography", async () => {
  const app = await open("./entries/infinite-scroll.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.wait(300);

  // Idle: ghost Load more button centered in the 48pt-min footer row.
  expect(app.texts("id:is-count")).toEqual(["9 / 25"]);
  expect(app.shows("id:is-main-load-more")).toBe(true);
  expect(app.shows("id:is-main-loading")).toBe(false);
  expect(app.shows("id:is-main-error")).toBe(false);
  expect(app.shows("id:is-main-end")).toBe(false);
  expect(app.layout("id:is-main")).toMatchObject({ x: 17, width: 358, height: 60 });
  expect(app.layout("id:is-main-load-more")).toMatchObject({ x: 151, width: 91, height: 28 });
  const loadMore = app.accessibility("id:is-main-load-more")!;
  expect(loadMore.role).toBe("button");
  expect(loadMore.label).toBe("Load more");
  expect(app.spanStyle("id:is-main-load-more >> text:Load more >> nth=0")!.fontSize).toBe(13);
  expect(app.spanStyle("id:is-main-load-more >> text:Load more >> nth=0")!.color).toBe("#323236ff");

  // Zh end rail: hairlines around the muted 13pt label.
  expect(app.texts("id:is-zh-end-text")).toEqual(["已经到底了"]);
  expect(app.layout("id:is-zh")).toMatchObject({ x: 393, y: 17, width: 358, height: 53 });
  expect(app.layout("id:is-zh-end")).toMatchObject({ x: 442, y: 33, width: 260, height: 21 });
  expect(app.layout("id:is-zh-end-line-start")).toMatchObject({ x: 442, y: 43, width: 100, height: 1 });
  expect(app.layout("id:is-zh-end-line-end")).toMatchObject({ x: 602, y: 43, width: 100, height: 1 });
  expect(app.layout("id:is-zh-end-text")).toMatchObject({ x: 554, y: 33, width: 36, height: 21 });
  expect(app.viewStyle("id:is-zh-end-line-start")!.backgroundColor).toBe("#09090b0e");
  const endText = app.spanStyle("id:is-zh-end-text >> text:已经到底了 >> nth=0")!;
  expect(endText.fontSize).toBe(13);
  expect(endText.fontWeight).toBe(400);
  expect(endText.lineHeight).toBeCloseTo(21.06, 1);
  expect(endText.color).toBe("#505056ff");
  const endAcc = app.accessibility("id:is-zh-end")!;
  expect(endAcc.role).toBe("status");
  expect(endAcc.name).toBe("已经到底了");

  // Controlled loading with a custom label and the sm spinner.
  expect(app.texts("id:is-custom-loading-text")).toEqual(["Fetching more…"]);
  expect(app.layout("id:is-custom-spinner")).toMatchObject({ x: 511, width: 14, height: 14 });
  expect(app.layout("id:is-custom-loading-text")).toMatchObject({ x: 533, width: 101, height: 21 });
  const loadingAcc = app.accessibility("id:is-custom-loading")!;
  expect(loadingAcc.role).toBe("status");
  expect(loadingAcc.name).toBe("Fetching more…");
  expect(loadingAcc.children![0]!.role).toBe("progressbar");
  expect(loadingAcc.children![0]!.busy).toBe(true);
  const loadingText = app.spanStyle("id:is-custom-loading-text >> text:Fetching more… >> nth=0")!;
  expect(loadingText.fontSize).toBe(13);
  expect(loadingText.fontWeight).toBe(400);
  expect(loadingText.color).toBe("#505056ff");
});

test("ToneInfiniteScroll auto-loads on proximity, latches errors, retries and reaches the end", async () => {
  const app = await open("./entries/infinite-scroll.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.wait(300);
  const log = () => app.texts("id:is-log")[0] ?? "";

  // Not near the threshold initially: 9 rows (432pt) vs 220 + 180.
  expect(log()).toBe("");
  expect(app.shows("id:is-main-load-more")).toBe(true);

  // Scrolling within 180pt of the bottom triggers page 2 (async loading state).
  await app.scroll("id:is-main-scroll", 100);
  await app.wait(60);
  expect(log()).toBe("start:1");
  expect(app.shows("id:is-main-loading")).toBe(true);
  expect(app.shows("id:is-main-load-more")).toBe(false);
  expect(app.layout("id:is-main-spinner")).toMatchObject({ width: 14, height: 14 });
  expect(app.layout("id:is-main-loading-text")).toMatchObject({ width: 58, height: 21 });
  expect(app.texts("id:is-main-loading-text")).toEqual(["Loading…"]);
  const loadingAcc = app.accessibility("id:is-main-loading")!;
  expect(loadingAcc.role).toBe("status");
  expect(loadingAcc.children![0]!.role).toBe("progressbar");
  await app.wait(450);
  expect(app.texts("id:is-count")).toEqual(["13 / 25"]);
  expect(log()).toBe("start:1 · done:13");
  expect(app.shows("id:is-main-load-more")).toBe(true);

  // A rejected loader shows the error message and retry button; no retry loop.
  await app.press("id:is-ctl-msg");
  await app.wait(80);
  await app.scroll("id:is-main-scroll", 220);
  await app.wait(60);
  expect(log()).toBe("start:1 · done:13 · start:2");
  expect(app.shows("id:is-main-loading")).toBe(true);
  await app.wait(450);
  expect(log()).toBe("start:1 · done:13 · start:2 · reject:Network down");
  expect(app.shows("id:is-main-error")).toBe(true);
  expect(app.shows("id:is-main-loading")).toBe(false);
  expect(app.texts("id:is-main-retry")).toEqual(["Network down"]);
  const errorAcc = app.accessibility("id:is-main-error")!;
  expect(errorAcc.role).toBe("alert");
  expect(errorAcc.label).toBe("Network down");
  expect(errorAcc.children![0]!.role).toBe("button");
  expect(errorAcc.children![0]!.label).toBe("Network down");
  await app.wait(350);
  expect(log()).toBe("start:1 · done:13 · start:2 · reject:Network down");
  expect(app.shows("id:is-main-error")).toBe(true);

  // Manual retry clears the latent error and loads page 3.
  await app.press("id:is-main-retry");
  await app.wait(60);
  expect(log()).toBe("start:1 · done:13 · start:2 · reject:Network down · start:3");
  expect(app.shows("id:is-main-loading")).toBe(true);
  await app.wait(450);
  expect(app.texts("id:is-count")).toEqual(["17 / 25"]);
  expect(log()).toBe("start:1 · done:13 · start:2 · reject:Network down · start:3 · done:17");
  expect(app.shows("id:is-main-load-more")).toBe(true);

  // Manual Load more appends without waiting for the threshold.
  await app.press("id:is-main-load-more");
  await app.wait(60);
  expect(log()).toMatch(/start:4$/);
  await app.wait(450);
  expect(app.texts("id:is-count")).toEqual(["21 / 25"]);
  expect(log()).toMatch(/done:21$/);

  // A non-Error rejection uses the default retry label.
  await app.press("id:is-ctl-generic");
  await app.wait(80);
  await app.press("id:is-main-load-more");
  await app.wait(450);
  expect(log()).toMatch(/start:5 · reject:generic$/);
  expect(app.shows("id:is-main-error")).toBe(true);
  expect(app.accessibility("id:is-main-error")!.label).toBe("Failed · Tap to retry");
  expect(app.texts("id:is-main-retry")).toEqual(["Failed · Tap to retry"]);

  // Ending the feed clears the latched error and shows the end rail.
  await app.press("id:is-ctl-end");
  await app.wait(250);
  expect(app.texts("id:is-count")).toEqual(["25 / 25"]);
  expect(app.shows("id:is-main-error")).toBe(false);
  expect(app.shows("id:is-main-end")).toBe(true);
  expect(app.accessibility("id:is-main-end")!.role).toBe("status");
  expect(app.texts("id:is-main-end-text")).toEqual(["No more items"]);
  expect(app.layout("id:is-main-end")).toMatchObject({ width: 260, height: 21 });
  expect(app.layout("id:is-main-end-text")).toMatchObject({ width: 93, height: 21 });
  expect(app.spanStyle("id:is-main-end-text >> text:No more items >> nth=0")!.color).toBe("#505056ff");
  await app.scroll("id:is-main-scroll", 2000);
  await app.wait(250);
  expect(app.layout("id:is-main-end")!.clipped).toBe(false);
  expect(app.layout("id:is-main-end-line-start")!.width).toBeGreaterThan(0);
  expect(app.layout("id:is-main-end-line-end")!.width).toBeGreaterThan(0);
});

test("ToneInfiniteScroll honors controlled loading, external error and disabled trigger pause", async () => {
  const app = await open("./entries/infinite-scroll.tsx", {
    colorScheme: "light",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.wait(300);
  const log = () => app.texts("id:is-log")[0] ?? "";

  // External string error overrides the display text; boolean uses retryLabel.
  await app.press("id:is-ctl-ext-str");
  await app.wait(160);
  expect(app.shows("id:is-main-error")).toBe(true);
  expect(app.accessibility("id:is-main-error")!.label).toBe("Sync failed");
  expect(app.texts("id:is-main-retry")).toEqual(["Sync failed"]);
  await app.press("id:is-ctl-ext-bool");
  await app.wait(160);
  expect(app.accessibility("id:is-main-error")!.label).toBe("Failed · Tap to retry");
  expect(app.texts("id:is-main-retry")).toEqual(["Failed · Tap to retry"]);

  // Retrying runs the loader; the fixture clears its external error on load.
  await app.press("id:is-main-retry");
  await app.wait(60);
  expect(app.shows("id:is-main-loading")).toBe(true);
  expect(app.shows("id:is-main-error")).toBe(false);
  await app.wait(450);
  expect(app.texts("id:is-count")).toEqual(["13 / 25"]);
  expect(log()).toBe("start:1 · done:13");

  // Controlled loading shows the loading row and blocks triggers.
  await app.press("id:is-ctl-loading");
  await app.wait(200);
  expect(app.shows("id:is-main-loading")).toBe(true);
  expect(app.shows("id:is-main-load-more")).toBe(false);
  expect(app.texts("id:is-main-loading-text")).toEqual(["Loading…"]);
  expect(log()).toBe("start:1 · done:13");
  await app.wait(250);
  expect(log()).toBe("start:1 · done:13");
  await app.press("id:is-ctl-loading");
  await app.wait(200);
  expect(app.shows("id:is-main-load-more")).toBe(true);

  // Disabled pauses automatic triggers and manual loads until re-enabled.
  await app.press("id:is-ctl-disabled");
  await app.wait(120);
  await app.scroll("id:is-main-scroll", 800);
  await app.wait(350);
  expect(log()).toBe("start:1 · done:13");
  expect(app.shows("id:is-main-load-more")).toBe(true);
  await app.press("id:is-main-load-more");
  await app.wait(350);
  expect(log()).toBe("start:1 · done:13");
  expect(app.shows("id:is-main-load-more")).toBe(true);

  // Re-enabling resumes the deferred automatic load near the bottom.
  await app.press("id:is-ctl-disabled");
  await app.wait(80);
  expect(app.shows("id:is-main-loading")).toBe(true);
  expect(log()).toMatch(/start:2$/);
  await app.wait(450);
  expect(app.texts("id:is-count")).toEqual(["17 / 25"]);
  expect(log()).toMatch(/start:2 · done:17/);
});

test("ToneInfiniteScroll follows dark tokens for labels, hairlines and load-more button", async () => {
  const app = await open("./entries/infinite-scroll.tsx", {
    colorScheme: "dark",
    width: 900,
    height: 700,
    platform: "linux",
  });
  await app.wait(300);
  expect(app.spanStyle("id:is-zh-end-text >> text:已经到底了 >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.viewStyle("id:is-zh-end-line-start")!.backgroundColor).toBe("#ffffff0f");
  expect(app.spanStyle("id:is-custom-loading-text >> text:Fetching more… >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:is-main-load-more >> text:Load more >> nth=0")!.color).toBe("#d4d4d8ff");
});
