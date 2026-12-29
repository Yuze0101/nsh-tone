import { expect, open, test } from "nsh/test";
import {
  resolveTimelineTone,
  timelineNodeIcon,
  timelineNodeIconSize,
} from "nsh-tone";

test("ToneTimeline resolves tone aliases, node icons and sizes", () => {
  expect(resolveTimelineTone(undefined)).toBe("neutral");
  expect(resolveTimelineTone("neutral")).toBe("neutral");
  expect(resolveTimelineTone("danger")).toBe("destructive");
  expect(resolveTimelineTone("destructive")).toBe("destructive");
  expect(resolveTimelineTone("success")).toBe("success");
  expect(resolveTimelineTone("info")).toBe("info");
  expect(resolveTimelineTone("warning")).toBe("warning");
  expect(resolveTimelineTone("ai")).toBe("ai");

  expect(timelineNodeIcon(undefined)).toBeNull();
  expect(timelineNodeIcon("neutral")).toBeNull();
  expect(timelineNodeIcon("success")).toBe("check");
  expect(timelineNodeIcon("info")).toBe("info");
  expect(timelineNodeIcon("warning")).toBe("triangle-alert");
  expect(timelineNodeIcon("destructive")).toBe("circle-x");
  expect(timelineNodeIcon("danger")).toBe("circle-x");
  expect(timelineNodeIcon("ai")).toBe("cpu");

  expect(timelineNodeIconSize(undefined)).toBe(8);
  expect(timelineNodeIconSize("neutral")).toBe(8);
  expect(timelineNodeIconSize("success")).toBe(12);
  expect(timelineNodeIconSize("danger")).toBe(12);
});

test("ToneTimeline renders list semantics, connectors, tone nodes, typography and item slots", async () => {
  const app = await open("./entries/timeline.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("text:Timeline fixtures", { timeout: 3000 });
  await app.wait(300);

  // Root list semantics, composed name and explicit label override.
  const mainAcc = app.accessibility("id:tl-main")!;
  expect(mainAcc.role).toBe("list");
  expect(mainAcc.name).toBe(
    "ToneNote sync 3.4.2 live v3.4.2 Today 09:14 7d3c9b4 · cn-northwest-1 Deployed by release-bot 46 workspaces verified Today 09:08 1,482 docs · 37 ms P95 meta slot jsx Legacy archive policy enabled Yesterday 16:42 Rate limit approaching Yesterday 15:10 Workspace at 82% of hourly quota Sync job failed Yesterday 11:02 HTTP 500 from edge origin Webhook rejected Yesterday 10:58 AI summary generated Yesterday 09:40 Manual rollback Monday 18:20 No detail or meta Monday 09:00"
  );
  const labeledAcc = app.accessibility("id:tl-labeled")!;
  expect(labeledAcc.role).toBe("list");
  expect(labeledAcc.label).toBe("Release history");
  expect(labeledAcc.name).toBe("Release history");
  expect(app.accessibility("id:tl-main-item-sync")!.name).toBe(
    "ToneNote sync 3.4.2 live v3.4.2 Today 09:14 7d3c9b4 · cn-northwest-1 Deployed by release-bot"
  );

  // Root column: 420 wide at x=20, y=116, 449 high (9 items, 14pt gaps).
  expect(app.layout("id:tl-main")).toMatchObject({ x: 20, y: 116, width: 420, height: 449 });

  // First item: 72 high; node 24×24 at the start; content inset 32pt.
  expect(app.layout("id:tl-main-item-sync")).toMatchObject({ x: 20, y: 116, width: 420, height: 72 });
  expect(app.layout("id:tl-main-item-sync-node")).toMatchObject({ x: 20, y: 116, width: 24, height: 24 });
  const successNode = app.viewStyle("id:tl-main-item-sync-node")!;
  expect(successNode.backgroundColor).toBe("#ffffffff");
  expect(successNode.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(successNode.borderWidths).toEqual([1, 1, 1, 1]);
  expect(successNode.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:tl-main-item-sync-node-icon")).toMatchObject({ x: 26, y: 122, width: 12, height: 12 });
  expect(app.viewStyle("id:tl-main-item-sync-node")!.borderColors![0]).toBe("#e8e8ebff");

  // Connector: 1pt at x=32 (node centre), from node bottom 24 down −14 into the next item.
  const connector = app.viewStyle("id:tl-main-item-sync-connector")!;
  expect(connector.backgroundColor).toBe("#e8e8ebff");
  expect(app.layout("id:tl-main-item-sync-connector")).toMatchObject({ x: 32, y: 140, width: 1, height: 62 });
  expect(app.layout("id:tl-main-item-verified-connector")).toMatchObject({ x: 32, y: 226, width: 1, height: 59 });
  expect(app.layout("id:tl-main-item-neutral-connector")).toMatchObject({ x: 32, y: 309, width: 1, height: 11 });
  expect(app.layout("id:tl-main-item-verified")).toMatchObject({ x: 20, y: 202, width: 420, height: 69 });

  // Header: title 14pt/500 ink + badge shrink 0 + 13pt tabular muted time on the right; detail 2pt below; meta 6pt below.
  expect(app.layout("id:tl-main-item-sync-header")).toMatchObject({ x: 52, y: 116, width: 388, height: 22 });
  expect(app.layout("id:tl-main-item-sync-title-group")).toMatchObject({ x: 52, y: 116, width: 251, height: 22 });
  expect(app.layout("id:tl-main-item-sync-title")).toMatchObject({ x: 52, y: 117, width: 185, height: 21 });
  expect(app.layout("id:tl-main-item-sync-badge")).toMatchObject({ x: 245, y: 116, width: 58, height: 22 });
  expect(app.layout("id:tl-main-item-sync-time")).toMatchObject({ x: 361, y: 118, width: 79, height: 19 });
  expect(app.layout("id:tl-main-item-sync-detail")).toMatchObject({ x: 52, y: 140, width: 388, height: 23 });
  expect(app.layout("id:tl-main-item-sync-meta")).toMatchObject({ x: 52, y: 169, width: 388, height: 19 });
  expect(app.layout("id:tl-main-item-sync-meta-text")).toMatchObject({ x: 52, y: 169, width: 388, height: 19 });

  const titleStyle = app.spanStyle("id:tl-main-item-sync-title >> text:ToneNote sync 3.4.2 live >> nth=0")!;
  expect(titleStyle.fontSize).toBe(14);
  expect(titleStyle.fontWeight).toBe(500);
  expect(titleStyle.lineHeight).toBeCloseTo(21, 1);
  expect(titleStyle.color).toBe("#09090bff");
  const timeStyle = app.spanStyle("id:tl-main-item-sync-time >> text:Today 09:14 >> nth=0")!;
  expect(timeStyle.fontSize).toBe(13);
  expect(timeStyle.fontWeight).toBe(400);
  expect(timeStyle.lineHeight).toBeCloseTo(19.5, 1);
  expect(timeStyle.color).toBe("#4c4c52ff");
  const detailStyle = app.spanStyle("id:tl-main-item-sync-detail >> text:7d3c9b4 · cn-northwest-1 >> nth=0")!;
  expect(detailStyle.fontSize).toBe(14);
  expect(detailStyle.lineHeight).toBeCloseTo(22.68, 1);
  expect(detailStyle.color).toBe("#4c4c52ff");
  const metaStyle = app.spanStyle("id:tl-main-item-sync-meta-text >> text:Deployed by release-bot >> nth=0")!;
  expect(metaStyle.fontSize).toBe(13);
  expect(metaStyle.lineHeight).toBeCloseTo(19.5, 1);
  expect(metaStyle.color).toBe("#4c4c52ff");
  expect(app.texts("id:tl-main-item-sync")).toEqual([
    "ToneNote sync 3.4.2 livev3.4.2Today 09:147d3c9b4 · cn-northwest-1Deployed by release-bot",
  ]);

  // JSX meta slot and item with detail/meta slots.
  expect(app.shows("id:tl-meta-jsx")).toBe(true);
  expect(app.texts("id:tl-main-item-verified")).toEqual([
    "46 workspaces verifiedToday 09:081,482 docs · 37 ms P95meta slot jsx",
  ]);
  expect(app.layout("id:tl-main-item-verified-detail")).toMatchObject({ x: 52, y: 225, width: 388, height: 23 });
  expect(app.layout("id:tl-main-item-verified-meta")).toMatchObject({ x: 52, y: 254, width: 388, height: 17 });

  // Tone nodes: warning & info share the border edge; destructive/danger use the danger border; neutral uses the 8pt ring.
  expect(app.viewStyle("id:tl-main-item-warn-node")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.layout("id:tl-main-item-warn-node-icon")).toMatchObject({ x: 26, y: 326, width: 12, height: 12 });
  expect(app.layout("id:tl-main-item-verified-node-icon")).toMatchObject({ x: 26, y: 208, width: 12, height: 12 });
  expect(app.layout("id:tl-main-item-fail-node-icon")).toMatchObject({ x: 26, y: 385, width: 12, height: 12 });
  expect(app.layout("id:tl-main-item-danger-node-icon")).toMatchObject({ x: 26, y: 445, width: 12, height: 12 });
  expect(app.layout("id:tl-main-item-ai-node-icon")).toMatchObject({ x: 26, y: 480, width: 12, height: 12 });
  expect(app.viewStyle("id:tl-main-item-fail-node")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:tl-main-item-danger-node")!.borderColors![0]).toBe("#f4d1d2ff");
  expect(app.viewStyle("id:tl-main-item-neutral-node")!.borderColors![0]).toBe("#e8e8ebff");
  expect(app.shows("id:tl-main-item-neutral-node-icon")).toBe(false);
  expect(app.layout("id:tl-main-item-neutral-node-ring")).toMatchObject({ x: 28, y: 293, width: 8, height: 8 });
  const ring = app.viewStyle("id:tl-main-item-neutral-node-ring")!;
  expect(ring.cornerRadii).toEqual([9999, 9999, 9999, 9999]);
  expect(ring.borderColors![0]).toBe("#4c4c52ff");
  expect(app.shows("id:tl-main-item-neutral-node-ring")).toBe(true);
  expect(app.shows("id:tl-main-item-empty-node-ring")).toBe(true);
  expect(app.layout("id:tl-main-item-empty-node-ring")).toMatchObject({ x: 28, y: 552, width: 8, height: 8 });
  expect(app.layout("id:tl-main-item-empty")).toMatchObject({ x: 20, y: 544, width: 420, height: 21 });

  // Custom icon replaces the tone glyph; empty detail is hidden; no trailing connector on the last item.
  expect(app.shows("id:tl-main-item-custom-node-custom")).toBe(true);
  expect(app.shows("id:tl-main-item-custom-node-icon")).toBe(false);
  expect(app.layout("id:tl-main-item-custom-node-custom")).toMatchObject({ x: 29, y: 514, width: 7, height: 14 });
  expect(app.texts("id:tl-main-item-custom")).toEqual(["Manual rollbackMonday 18:20R"]);
  expect(app.shows("id:tl-main-item-empty-detail")).toBe(false);
  expect(app.shows("id:tl-main-item-empty-meta")).toBe(false);
  expect(app.texts("id:tl-main-item-empty")).toEqual(["No detail or metaMonday 09:00"]);
  expect(app.shows("id:tl-main-item-empty-connector")).toBe(false);

  // Long title wraps, pushing the time to its own baseline row; the badge stays inline with the title.
  expect(app.layout("id:tl-labeled")).toMatchObject({ x: 20, y: 577, width: 420, height: 105 });
  expect(app.layout("id:tl-labeled-item-long")).toMatchObject({ x: 20, y: 577, width: 420, height: 70 });
  expect(app.layout("id:tl-labeled-item-long-header")).toMatchObject({ x: 52, y: 577, width: 388, height: 70 });
  expect(app.layout("id:tl-labeled-item-long-title-group")).toMatchObject({ x: 52, y: 577, width: 388, height: 42 });
  expect(app.layout("id:tl-labeled-item-long-title")).toMatchObject({ x: 52, y: 577, width: 348, height: 42 });
  expect(app.layout("id:tl-labeled-item-long-badge")).toMatchObject({ x: 408, y: 587, width: 32, height: 22 });
  expect(app.layout("id:tl-labeled-item-long-time")).toMatchObject({ x: 52, y: 627, width: 79, height: 20 });
  expect(app.layout("id:tl-labeled-item-long-connector")).toMatchObject({ x: 32, y: 601, width: 1, height: 60 });
  expect(app.accessibility("id:tl-labeled-item-long")!.name).toBe(
    "Workspace sync verification completed across all edge regions 46 Today 09:08"
  );
  expect(app.shows("id:tl-labeled-item-second-connector")).toBe(false);
});

test("ToneTimeline reactively adds and removes items, hands off connectors and follows dark tokens", async () => {
  const app = await open("./entries/timeline.tsx", { colorScheme: "light", width: 900, height: 2600, platform: "linux" });
  await app.waitFor("text:Timeline fixtures", { timeout: 3000 });
  await app.wait(300);

  expect(app.texts("id:tl-log")[0]).toBe("items 9");
  expect(app.shows("id:tl-main-item-extra")).toBe(false);
  expect(app.shows("id:tl-main-item-empty-connector")).toBe(false);

  // Add an item: the previous last item gains a connector, the new last item has none.
  await app.press("id:toggle-extra");
  await app.waitUntil(() => app.texts("id:tl-log")[0] === "items 10", { timeout: 2000 });
  expect(app.shows("id:tl-main-item-extra")).toBe(true);
  expect(app.texts("id:tl-main-item-extra-title")).toEqual(["Extra event"]);
  expect(app.shows("id:tl-main-item-extra-connector")).toBe(false);
  expect(app.shows("id:tl-main-item-empty-connector")).toBe(true);
  expect(app.layout("id:tl-main")).toMatchObject({ x: 20, y: 116, width: 420, height: 484 });
  expect(app.layout("id:tl-labeled")).toMatchObject({ x: 20, y: 612, width: 420, height: 105 });
  const extraNode = app.viewStyle("id:tl-main-item-extra-node")!;
  expect(extraNode.backgroundColor).toBe("#ffffffff");
  expect(extraNode.borderColors![0]).toBe("#e8e8ebff");
  expect(app.accessibility("id:tl-main")!.name).toContain("No detail or meta Monday 09:00 Extra event Just now");

  // Remove it again: connectors hand back and geometry restores.
  await app.press("id:toggle-extra");
  await app.waitUntil(() => app.texts("id:tl-log")[0] === "items 9", { timeout: 2000 });
  expect(app.shows("id:tl-main-item-extra")).toBe(false);
  expect(app.shows("id:tl-main-item-empty-connector")).toBe(false);
  expect(app.layout("id:tl-main")).toMatchObject({ x: 20, y: 116, width: 420, height: 449 });

  // Dark tokens and back.
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:tl-main-item-sync-node")?.backgroundColor === "#171719ff", { timeout: 2000 });
  expect(app.viewStyle("id:tl-main-item-sync-node")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:tl-main-item-warn-node")!.borderColors![0]).toBe("#262629ff");
  expect(app.viewStyle("id:tl-main-item-fail-node")!.borderColors![0]).toBe("#e5484d57");
  expect(app.viewStyle("id:tl-main-item-sync-connector")!.backgroundColor).toBe("#262629ff");
  expect(app.spanStyle("id:tl-main-item-sync-title >> text:ToneNote sync 3.4.2 live >> nth=0")!.color).toBe("#fafafaff");
  expect(app.spanStyle("id:tl-main-item-sync-time >> text:Today 09:14 >> nth=0")!.color).toBe("#b4b4baff");
  expect(app.spanStyle("id:tl-main-item-sync-detail >> text:7d3c9b4 · cn-northwest-1 >> nth=0")!.color).toBe("#b4b4baff");
  await app.press("id:toggle-scheme");
  await app.waitUntil(() => app.viewStyle("id:tl-main-item-sync-node")?.backgroundColor === "#ffffffff", { timeout: 2000 });
  expect(app.spanStyle("id:tl-main-item-sync-title >> text:ToneNote sync 3.4.2 live >> nth=0")!.color).toBe("#09090bff");
  expect(app.viewStyle("id:tl-main-item-sync-node")!.borderColors![0]).toBe("#e8e8ebff");
});

test("ToneTimeline narrow 390pt layout wraps long titles, badges, details and meta inside the column", async () => {
  const app = await open("./entries/timeline-narrow.tsx", { colorScheme: "light", width: 390, height: 900, platform: "linux" });
  await app.waitFor("text:narrow timeline fixture", { timeout: 3000 });
  await app.wait(300);

  expect(app.layout("id:tl-narrow")).toMatchObject({ x: 16, y: 45, width: 358, height: 218 });
  expect(app.layout("id:tl-narrow-item-long")).toMatchObject({ x: 16, y: 45, width: 358, height: 183 });
  expect(app.layout("id:tl-narrow-item-long-node")).toMatchObject({ x: 16, y: 45, width: 24, height: 24 });
  expect(app.layout("id:tl-narrow-item-long-connector")).toMatchObject({ x: 28, y: 69, width: 1, height: 173 });
  expect(app.layout("id:tl-narrow-item-long-header")).toMatchObject({ x: 48, y: 45, width: 326, height: 90 });
  expect(app.layout("id:tl-narrow-item-long-title-group")).toMatchObject({ x: 48, y: 45, width: 326, height: 63 });
  expect(app.layout("id:tl-narrow-item-long-title")).toMatchObject({ x: 48, y: 45, width: 260, height: 63 });
  expect(app.layout("id:tl-narrow-item-long-badge")).toMatchObject({ x: 316, y: 65, width: 58, height: 22 });
  expect(app.layout("id:tl-narrow-item-long-time")).toMatchObject({ x: 48, y: 116, width: 79, height: 19 });
  expect(app.layout("id:tl-narrow-item-long-detail")).toMatchObject({ x: 48, y: 137, width: 326, height: 46 });
  expect(app.layout("id:tl-narrow-item-long-meta")).toMatchObject({ x: 48, y: 189, width: 326, height: 39 });
  expect(app.layout("id:tl-narrow-item-long-meta-text")).toMatchObject({ x: 48, y: 189, width: 326, height: 39 });
  expect(app.layout("id:tl-narrow-item-second")).toMatchObject({ x: 16, y: 242, width: 358, height: 21 });
  expect(app.layout("id:tl-narrow-item-second-header")).toMatchObject({ x: 48, y: 242, width: 326, height: 21 });
  expect(app.layout("id:tl-narrow-item-second-title")).toMatchObject({ x: 48, y: 242, width: 170, height: 21 });
  expect(app.layout("id:tl-narrow-item-second-time")).toMatchObject({ x: 295, y: 243, width: 79, height: 20 });
  expect(app.shows("id:tl-narrow-item-second-connector")).toBe(false);

  // Everything stays inside the 358pt column (right edge 374).
  expect(48 + 260).toBeLessThanOrEqual(316);
  expect(316 + 58).toBe(374);
  expect(app.accessibility("id:tl-narrow")!.role).toBe("list");
  expect(app.accessibility("id:tl-narrow")!.name).toBe(
    "ToneNote sync service 3.4.2 rollout completed across every edge region v3.4.2 Today 09:14 7d3c9b4 · cn-northwest-1 · 1,482 documents · 37 ms P95 Deployed by release-bot · rollback window 30 minutes 46 workspaces verified Today 09:08"
  );
});
