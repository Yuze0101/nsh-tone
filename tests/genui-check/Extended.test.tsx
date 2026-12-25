import { expect, open, test } from "nsh/test";

type AppHandle = Awaited<ReturnType<typeof open>>;

function logsOf(app: AppHandle): string {
  return app.texts("id:ext-log")[0] ?? "";
}

function stateOf(app: AppHandle): Record<string, any> {
  return JSON.parse(app.texts("id:ext-state")[0] ?? "{}") as Record<string, any>;
}

test("GenUI extended registry renders all 33 extended components", async () => {
  const app = await open("./Extended.tsx", { colorScheme: "light", width: 1000, height: 6000, platform: "linux" });
  await app.waitFor("text:GenUI Extended Showcase", { timeout: 3000 });
  expect(app.texts("id:ext-violations")[0]).toBe("");
  expect(logsOf(app)).toBe("");
  const texts = app.texts().join("|");
  for (const expected of [
    "GenUI Extended Showcase",
    "Profile form",
    "Enter a work email",
    "Work email",
    "Save",
    "Reset",
    "EMPTY",
    "Nothing here yet",
    "Create your first deployment",
    "Create",
    "Refresh",
    "Color",
    "#0B7FFF",
    "MRR",
    "$12,800",
    "+8.2%",
    "vs last month",
    "Billing overview",
    "Ada Lovelace",
    "Grace Hopper",
    "Linus Torvalds",
    "Margaret Hamilton",
    "example.ts",
    "export const tone = 'ui';",
    "Release notes",
    "Faster streaming",
    "1. docs.example",
    "Deployed",
    "Version 1.2",
    "Revenue",
    "$48.2k",
    "+12%",
    "Jan",
    "Sales",
    "Costs",
    "Export CSV",
    "W1",
    "Visits",
    "100",
    "Total",
    "Direct",
    "60 · 60%",
    "Compute",
    "Q1",
    "Churn",
    "Mon",
    "3 commits",
    "A",
    "B",
    "Visits",
    "1000 · 100%",
    "Signups",
    "Paid",
    "72%",
    "Score",
    "0 – 100",
    "Reasoned · Analysis · 3.2s",
    "Sources (2)",
    "[1] tone.dev",
    "a.ts",
    "Unified",
    "Split",
    "Apply all",
    "b.ts",
    "@@ -1,2 +1,2 @@",
    "- const x = 1;",
    "+ const x = 2;",
    "Fetch rows",
    "Run tests",
    "terminal · shell · awaiting_approval",
    "Approve",
    "Reject",
    "$ npm test",
    "Needs shell access",
    "Migration plan",
    "Add step",
    "Audit",
    "Implement",
    "Verify",
    "tone-mini",
    "12000 / 20000",
    "system: 1000",
    "cache 25%",
    "Deploy production",
    "High risk",
    "Always allow for this session",
    "Context",
    "3 items · max 8000 tokens",
    "System prompt",
    "README.md",
    "Chat history",
    "Compact",
    "Prune",
  ]) {
    expect(texts).toContain(expected);
  }
});

test("GenUI extended form validation, status actions, KPI press and markdown citations", async () => {
  const app = await open("./Extended.tsx", { colorScheme: "light", width: 1000, height: 6000, platform: "linux" });
  await app.waitFor("text:GenUI Extended Showcase", { timeout: 3000 });

  // Form submit with an invalid empty email shows the validation summary and does not dispatch.
  await app.press("id:genui-form-submit");
  await app.waitFor("text:Please resolve 1 highlighted validation error before submitting.", { timeout: 3000 });
  expect(logsOf(app)).toBe("");
  await app.type("id:genui-form-email", "ada@work.com");
  await app.waitUntil(() => app.texts("id:ext-state")[0]!.includes('"email":"ada@work.com"'), { timeout: 3000 });
  await app.press("id:genui-form-submit");
  await app.waitUntil(() => logsOf(app).includes("notify:form-submit"), { timeout: 3000 });
  expect(app.shows("text:Please resolve 1 highlighted validation error before submitting.")).toBe(false);
  await app.press("id:genui-form-reset");
  await app.waitUntil(() => logsOf(app).includes("notify:form-reset"), { timeout: 3000 });

  // StatusView actions.
  await app.press("id:genui-status-view-primary");
  await app.waitUntil(() => logsOf(app).includes("notify:status-primary"), { timeout: 3000 });
  await app.press("id:genui-status-view-secondary");
  await app.waitUntil(() => logsOf(app).includes("notify:status-secondary"), { timeout: 3000 });

  // KpiCard press.
  await app.press("id:genui-kpi-card");
  await app.waitUntil(() => logsOf(app).includes("notify:kpi-press"), { timeout: 3000 });

  // Markdown citation chip.
  await app.press("id:genui-markdown-citation-c1");
  await app.waitUntil(() => logsOf(app).includes("notify:citation"), { timeout: 3000 });
});

test("GenUI extended charts and analytics emit selection events and bind state", async () => {
  const app = await open("./Extended.tsx", { colorScheme: "light", width: 1000, height: 6000, platform: "linux" });
  await app.waitFor("text:GenUI Extended Showcase", { timeout: 3000 });

  await app.press("id:genui-bar-chart-point-1");
  await app.waitUntil(() => logsOf(app).includes("notify:bar-point"), { timeout: 3000 });
  await app.press("id:genui-line-area-chart-point-2");
  await app.waitUntil(() => logsOf(app).includes("notify:line-point"), { timeout: 3000 });
  await app.press("id:genui-combo-chart-point-0");
  await app.waitUntil(() => logsOf(app).includes("notify:combo-point"), { timeout: 3000 });
  await app.press("id:genui-chart-card-export");
  await app.waitUntil(() => logsOf(app).includes("notify:chart-export"), { timeout: 3000 });

  await app.press("id:genui-breakdown-bar-segment-b2");
  await app.waitUntil(() => logsOf(app).includes("notify:breakdown-select"), { timeout: 3000 });
  await app.waitUntil(() => app.texts("id:ext-state")[0]!.includes('"breakActive":"b2"'), { timeout: 3000 });
  await app.press("id:genui-breakdown-bar-legend-b3");
  await app.waitUntil(() => app.texts("id:ext-state")[0]!.includes('"breakActive":"b3"'), { timeout: 3000 });

  await app.press("id:genui-matrix-heatmap-cell-1-0");
  await app.waitUntil(() => logsOf(app).includes("notify:matrix-cell"), { timeout: 3000 });
  await app.press("id:genui-funnel-chart-stage-s2");
  await app.waitUntil(() => logsOf(app).includes("notify:funnel-stage"), { timeout: 3000 });
});

test("GenUI extended overlays, reasoning, sources, diff viewer and AI cards", async () => {
  const app = await open("./Extended.tsx", { colorScheme: "light", width: 1000, height: 6000, platform: "linux" });
  await app.waitFor("text:GenUI Extended Showcase", { timeout: 3000 });

  // Dialog.
  await app.press("id:ext-open-dialog");
  await app.waitFor("text:Dialog body", { timeout: 3000 });
  await app.press("id:genui-dialog-close");
  await app.waitUntil(() => logsOf(app).includes("notify:dialog-close"), { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).openDialog === false, { timeout: 3000 });

  // Sheet.
  await app.press("id:ext-open-sheet");
  await app.waitFor("text:Sheet body", { timeout: 3000 });
  await app.press("id:genui-sheet-close");
  await app.waitUntil(() => logsOf(app).includes("notify:sheet-close"), { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).openSheet === false, { timeout: 3000 });

  // Drawer.
  await app.press("id:ext-open-drawer");
  await app.waitFor("text:Drawer body", { timeout: 3000 });
  await app.press("id:genui-drawer-close");
  await app.waitUntil(() => logsOf(app).includes("notify:drawer-close"), { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).openDrawer === false, { timeout: 3000 });

  // Confirm dialog cancel then confirm.
  await app.press("id:ext-open-confirm");
  await app.waitFor("text:Delete workspace?", { timeout: 3000 });
  await app.press("id:genui-confirm-dialog-cancel");
  await app.waitUntil(() => logsOf(app).includes("notify:confirm-cancel"), { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).openConfirm === false, { timeout: 3000 });
  await app.press("id:ext-open-confirm");
  await app.waitFor("text:Delete workspace?", { timeout: 3000 });
  await app.press("id:genui-confirm-dialog-confirm");
  await app.waitUntil(() => logsOf(app).includes("notify:confirm-yes"), { timeout: 3000 });

  // Reasoning panel collapsible.
  await app.press("id:genui-reasoning-panel-trigger");
  await app.waitFor("text:1. Read spec", { timeout: 3000 });
  await app.waitFor("text:Final reasoning summary", { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).reasoningOpen === true, { timeout: 3000 });

  // Sources bar.
  await app.press("id:genui-sources-bar-source-s1");
  await app.waitUntil(() => logsOf(app).includes("notify:source-select"), { timeout: 3000 });
  await app.press("id:genui-sources-bar-toggle");
  await app.waitFor("text:[1] Tone UI docs — Component docs", { timeout: 3000 });

  // Diff viewer: accept hunk, apply all, switch view mode and file.
  await app.press("id:genui-diff-viewer-accept-h1");
  await app.waitUntil(() => logsOf(app).includes("notify:diff-decision"), { timeout: 3000 });
  await app.press("id:genui-diff-viewer-apply-all");
  await app.waitUntil(() => logsOf(app).includes("notify:apply-all"), { timeout: 3000 });
  await app.press("id:genui-diff-viewer-mode-split");
  await app.waitUntil(() => stateOf(app).diffView === "split", { timeout: 3000 });
  await app.press("id:genui-diff-viewer-file-b");
  await app.waitUntil(() => stateOf(app).diffFile === "b", { timeout: 3000 });
  await app.waitFor("text:+ const y = 3;", { timeout: 3000 });

  // Tool call card expand, approve event, tool trace.
  await app.press("id:genui-tool-call-card-header");
  await app.waitFor("text:test 1 passed", { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).toolExpanded === true, { timeout: 3000 });
  await app.press("id:genui-tool-call-card-approve");
  await app.waitUntil(() => logsOf(app).includes("notify:tool-approve"), { timeout: 3000 });

  // Agent plan card actions.
  await app.press("id:genui-agent-plan-card-step-p2");
  await app.waitUntil(() => logsOf(app).includes("notify:plan-toggle"), { timeout: 3000 });
  await app.press("id:genui-agent-plan-card-add");
  await app.waitUntil(() => logsOf(app).includes("notify:plan-add"), { timeout: 3000 });
  await app.press("id:genui-agent-plan-card-remove-p2");
  await app.waitUntil(() => logsOf(app).includes("notify:plan-remove"), { timeout: 3000 });

  // Token meter tray, approval card, context tray actions.
  await app.press("id:genui-token-meter");
  await app.waitUntil(() => logsOf(app).includes("notify:token-tray"), { timeout: 3000 });
  await app.press("id:genui-approval-card-approve");
  await app.waitUntil(() => logsOf(app).includes("notify:approval-approve"), { timeout: 3000 });
  await app.waitUntil(() => stateOf(app).approvalStatus === "approved", { timeout: 3000 });
  await app.press("id:genui-context-tray-toggle-i1");
  await app.waitUntil(() => logsOf(app).includes("notify:ctx-toggle"), { timeout: 3000 });
  await app.press("id:genui-context-tray-remove-i2");
  await app.waitUntil(() => logsOf(app).includes("notify:ctx-remove"), { timeout: 3000 });
  await app.press("id:genui-context-tray-compact");
  await app.waitUntil(() => logsOf(app).includes("notify:ctx-compact"), { timeout: 3000 });
  await app.press("id:genui-context-tray-prune");
  await app.waitUntil(() => logsOf(app).includes("notify:ctx-prune"), { timeout: 3000 });
});
